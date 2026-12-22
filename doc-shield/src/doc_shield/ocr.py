"""Optional local OCR via tesseract. Never sends pixels off-device."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

from PIL import Image


def tesseract_available() -> bool:
    return shutil.which("tesseract") is not None


def ocr_image(image: Image.Image) -> str:
    if not tesseract_available():
        return ""
    tmp = Path("/tmp/doc-shield-ocr.png")
    image.save(tmp, format="PNG")
    result = subprocess.run(
        ["tesseract", str(tmp), "stdout", "--psm", "6"],
        check=False,
        capture_output=True,
        text=True,
    )
    return result.stdout or ""


def ocr_boxes(image: Image.Image) -> list[dict[str, object]]:
    if not tesseract_available():
        return []
    tmp = Path("/tmp/doc-shield-ocr.png")
    image.save(tmp, format="PNG")
    result = subprocess.run(
        ["tesseract", str(tmp), "stdout", "--psm", "6", "tsv"],
        check=False,
        capture_output=True,
        text=True,
    )
    rows = (result.stdout or "").splitlines()
    if not rows:
        return []
    boxes: list[dict[str, object]] = []
    for row in rows[1:]:
        parts = row.split("\t")
        if len(parts) < 12:
            continue
        text = parts[11].strip()
        if not text:
            continue
        boxes.append(
            {
                "text": text,
                "left": int(parts[6]),
                "top": int(parts[7]),
                "width": int(parts[8]),
                "height": int(parts[9]),
            }
        )
    return boxes
