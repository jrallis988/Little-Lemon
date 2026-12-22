#!/usr/bin/env python3
"""Defensive residual benchmark on synthetic documents.

This checks whether hidden text, metadata, and unmasked PII survive sanitizing.
It does not reconstruct shredded fragments.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(Path(__file__).resolve().parent))

from generate_synthetic import HIDDEN_AUTHOR, HIDDEN_SSN, generate_all  # noqa: E402
from doc_shield.detect import find_pii  # noqa: E402
from doc_shield.inspect import extract_pdf_text, residual_report  # noqa: E402
from doc_shield.ocr import ocr_image  # noqa: E402
from doc_shield.pipeline import sanitize_file  # noqa: E402
from doc_shield.scrub import show_metadata  # noqa: E402
from PIL import Image  # noqa: E402

RESULTS = Path(__file__).resolve().parent / "results"


def score_hidden_pdf(text: str, metadata: str) -> int:
    blob = f"{text}\n{metadata}"
    if HIDDEN_SSN in blob or HIDDEN_AUTHOR in blob:
        return 3
    if text.strip():
        return 2
    return 0


def score_visible_ocr(text: str) -> int:
    if HIDDEN_SSN in text.replace(" ", ""):
        return 3
    matches = find_pii(text)
    if any(match.kind == "SSN" for match in matches):
        return 3
    if "SYNTHETIC" in text.upper() or "TEST PERSON" in text.upper():
        return 2
    if text.strip():
        return 1
    return 0


def main() -> int:
    fixtures = generate_all()
    RESULTS.mkdir(parents=True, exist_ok=True)
    work = RESULTS / "work"
    work.mkdir(exist_ok=True)

    raw_text = extract_pdf_text(fixtures["w2"])
    raw_meta = show_metadata(fixtures["w2"]) + fixtures["w2"].read_bytes().decode("latin-1", "ignore")
    control_score = score_hidden_pdf(raw_text, raw_meta)

    sanitized_pdf = work / "w2.sanitized.pdf"
    sanitize_file(fixtures["w2"], sanitized_pdf, noise=True)
    sanitized_text = extract_pdf_text(sanitized_pdf)
    sanitized_meta = show_metadata(sanitized_pdf)
    sanitizer_hidden_score = score_hidden_pdf(sanitized_text, sanitized_meta)
    sanitizer_residual = residual_report(sanitized_pdf)

    sanitized_id = work / "id.sanitized.jpg"
    sanitize_file(fixtures["id"], sanitized_id, noise=True)
    id_meta = show_metadata(sanitized_id)
    id_ocr = ocr_image(Image.open(sanitized_id))
    # Visible synthetic ID text is expected to remain readable; hidden GPS must not.
    gps_leaked = "43.0" in id_meta or "GPS fixture" in id_meta
    id_hidden_score = 3 if gps_leaked else 0

    # Physical protocol simulation: mask the SSN band, then OCR the masked page.
    masked = Image.open(fixtures["id"]).convert("RGB")
    # The synthetic SSN sits near y=180 on a 400px-tall card.
    from PIL import ImageDraw

    ImageDraw.Draw(masked).rectangle((30, 170, 280, 210), fill=(0, 0, 0))
    masked_path = work / "id.masked.png"
    masked.save(masked_path)
    masked_ocr = ocr_image(masked)
    physical_score = 0 if HIDDEN_SSN not in masked_ocr.replace(" ", "") else 3

    rows = [
        {
            "condition": "A_control_overlay_pdf",
            "target": "hidden PDF text/metadata",
            "score": control_score,
            "detail": "Black overlay still leaves extractable text" if control_score else "no hidden recovery",
        },
        {
            "condition": "C_digital_sanitizer",
            "target": "hidden PDF text/metadata",
            "score": sanitizer_hidden_score,
            "hidden_text_bytes": sanitizer_residual["hidden_text_bytes"],
            "metadata_clean": sanitizer_residual["metadata_clean"],
        },
        {
            "condition": "C_digital_sanitizer",
            "target": "image EXIF/GPS",
            "score": id_hidden_score,
            "metadata": id_meta,
        },
        {
            "condition": "D_physical_mask",
            "target": "masked SSN OCR",
            "score": physical_score,
            "ocr_excerpt": masked_ocr[:200],
        },
        {
            "condition": "visible_page_after_sanitize",
            "target": "OCR of still-visible ID fields",
            "score": score_visible_ocr(id_ocr),
            "note": "Visible content remains visible after sanitizing; mask before sharing.",
        },
    ]

    hidden_scores = [sanitizer_hidden_score, id_hidden_score, physical_score]
    average_hidden = sum(hidden_scores) / len(hidden_scores)
    gate = (
        sanitizer_hidden_score == 0
        and id_hidden_score == 0
        and sanitizer_residual["hidden_text_bytes"] == 0
        and bool(sanitizer_residual["metadata_clean"])
        and average_hidden <= 0.2
    )
    payload = {
        "dataset": "synthetic fixtures only",
        "control_overlay_score": control_score,
        "hidden_average": average_hidden,
        "pass": gate,
        "rows": rows,
    }
    (RESULTS / "latest.json").write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    lines = [
        "# doc-shield defensive residual benchmark",
        "",
        f"- Control overlay hidden-text score: `{control_score}`",
        f"- Hidden-channel average (C/D): `{average_hidden:.2f}`",
        f"- Pass gate: `{'PASS' if gate else 'FAIL'}`",
        "",
    ]
    for row in rows:
        lines.append(f"- {row['condition']} / {row['target']}: score `{row['score']}`")
    (RESULTS / "latest.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print((RESULTS / "latest.md").read_text(encoding="utf-8"))
    return 0 if gate else 1


if __name__ == "__main__":
    raise SystemExit(main())
