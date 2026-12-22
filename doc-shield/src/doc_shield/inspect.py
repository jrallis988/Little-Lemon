"""Local residual checks: hidden PDF text, metadata, and extractable strings."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

from doc_shield.scrub import metadata_is_clean, show_metadata


def extract_pdf_text(path: Path) -> str:
    pdftotext = shutil.which("pdftotext")
    if not pdftotext:
        raise RuntimeError("pdftotext (poppler-utils) is required for residual checks")
    result = subprocess.run(
        [pdftotext, "-layout", str(path), "-"],
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        return ""
    return result.stdout or ""


def pdf_info(path: Path) -> str:
    pdfinfo = shutil.which("pdfinfo")
    if not pdfinfo:
        return ""
    result = subprocess.run(
        [pdfinfo, str(path)],
        check=False,
        capture_output=True,
        text=True,
    )
    return result.stdout or ""


def hidden_text_bytes(path: Path) -> int:
    if path.suffix.lower() != ".pdf":
        return 0
    text = extract_pdf_text(path).replace("\f", " ")
    return len(text.strip().encode("utf-8"))


def residual_report(path: Path) -> dict[str, object]:
    report: dict[str, object] = {
        "hidden_text_bytes": hidden_text_bytes(path),
        "metadata_clean": metadata_is_clean(path),
        "metadata_report": show_metadata(path),
    }
    if path.suffix.lower() == ".pdf":
        info = pdf_info(path)
        report["pdfinfo"] = info.strip()
        # Image-only PDFs should not advertise an author/title from the source.
        lowered = info.lower()
        report["pdfinfo_has_author"] = "author:" in lowered and not _empty_pdfinfo_field(info, "Author")
    return report


def _empty_pdfinfo_field(info: str, field: str) -> bool:
    for line in info.splitlines():
        if line.lower().startswith(field.lower() + ":"):
            return not line.split(":", 1)[1].strip()
    return True


def residual_pass(path: Path) -> bool:
    report = residual_report(path)
    return report["hidden_text_bytes"] == 0 and bool(report["metadata_clean"])
