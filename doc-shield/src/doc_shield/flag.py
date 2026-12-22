"""Pre-disposal helper: flag PII zones for physical masking and micro-cut shredding."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw

from doc_shield.detect import find_pii
from doc_shield.flatten import load_pages
from doc_shield.inspect import extract_pdf_text
from doc_shield.ocr import ocr_boxes, ocr_image, tesseract_available
from doc_shield.receipt import build_receipt, write_receipt

DISPOSAL_STEPS = [
    "Print or keep the flagged preview beside the original paper.",
    "Cover every flagged zone with opaque tape or a heavy black marker.",
    "Shred with a P-5 micro-cut shredder, not a strip-cut or P-4 cross-cut alone.",
    "Mix the shreds with unrelated paper clutter before disposal.",
    "Keep the local destruction receipt; do not photograph the unmasked pages.",
]


def _page_text(source: Path, page: Image.Image) -> str:
    if source.suffix.lower() == ".pdf":
        text = extract_pdf_text(source)
        if text.strip():
            return text
    return ocr_image(page)


def flag_document(source: Path, output: Path | None = None) -> dict[str, object]:
    source = source.expanduser().resolve()
    pages = load_pages(source, dpi=150)
    preview = pages[0].convert("RGB")
    draw = ImageDraw.Draw(preview)
    text = _page_text(source, pages[0])
    matches = find_pii(text)
    boxes = ocr_boxes(pages[0]) if tesseract_available() else []
    flagged_boxes = 0
    for box in boxes:
        token = str(box["text"])
        if find_pii(token) or any(match.value.replace(" ", "") in token.replace(" ", "") for match in matches):
            left = int(box["left"])
            top = int(box["top"])
            right = left + int(box["width"])
            bottom = top + int(box["height"])
            draw.rectangle((left - 2, top - 2, right + 2, bottom + 2), outline=(220, 30, 30), width=3)
            flagged_boxes += 1

    dest = (output or source.with_name(f"{source.stem}.flagged.png")).expanduser().resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)
    preview.save(dest, format="PNG")

    receipt = build_receipt(
        source=source,
        output=dest,
        method="pre-disposal-pii-flag",
        extra={
            "matches": [{"kind": match.kind, "value": match.value} for match in matches],
            "flagged_boxes": flagged_boxes,
            "disposal_steps": DISPOSAL_STEPS,
            "notes": "Flagged locally for physical masking. Raw pages were not uploaded.",
        },
    )
    json_path, md_path = write_receipt(receipt, dest.parent / dest.name)
    return {
        "output": dest,
        "matches": matches,
        "flagged_boxes": flagged_boxes,
        "steps": DISPOSAL_STEPS,
        "receipt_json": json_path,
        "receipt_md": md_path,
        "receipt": receipt,
    }
