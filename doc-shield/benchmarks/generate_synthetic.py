#!/usr/bin/env python3
"""Generate clearly fake documents for local residual tests. Never use real PII."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent / "synthetic_docs"
HIDDEN_SSN = "000-12-3456"
HIDDEN_AUTHOR = "HiddenAuthorSecret"
VISIBLE_NAME = "SYNTHETIC TEST PERSON"


def _font(size: int) -> ImageFont.ImageFont:
    try:
        return ImageFont.truetype("DejaVuSans.ttf", size)
    except OSError:
        return ImageFont.load_default()


def write_overlay_pdf(path: Path) -> None:
    """PDF with a black overlay and a still-extractable hidden text layer."""
    content = f"""BT
/F1 18 Tf
72 720 Td
(SYNTHETIC W-2 - NOT A REAL DOCUMENT) Tj
0 -28 Td
/F1 12 Tf
(Employee: {VISIBLE_NAME}) Tj
0 -20 Td
(SSN: {HIDDEN_SSN}) Tj
0 -20 Td
(Wages: 00000.00) Tj
ET
0 0 0 rg
70 668 180 18 re
f
"""
    _write_pdf(
        path,
        content,
        info={"Author": HIDDEN_AUTHOR, "Title": "Synthetic overlay W-2", "Subject": HIDDEN_SSN},
    )


def write_clean_text_pdf(path: Path) -> None:
    content = """BT
/F1 16 Tf
72 720 Td
(SYNTHETIC STATEMENT - NOT REAL) Tj
0 -24 Td
/F1 12 Tf
(Account: 000111222) Tj
ET
"""
    _write_pdf(path, content, info={"Author": "Synthetic Fixture"})


def write_id_image(path: Path) -> None:
    image = Image.new("RGB", (640, 400), (245, 245, 240))
    draw = ImageDraw.Draw(image)
    draw.rectangle((20, 20, 620, 380), outline=(20, 20, 20), width=3)
    draw.text((40, 40), "SYNTHETIC ID - NOT A REAL LICENSE", fill=(160, 0, 0), font=_font(22))
    draw.text((40, 100), f"Name: {VISIBLE_NAME}", fill=(0, 0, 0), font=_font(20))
    draw.text((40, 140), "ID: X0000000", fill=(0, 0, 0), font=_font(20))
    draw.text((40, 180), f"SSN: {HIDDEN_SSN}", fill=(0, 0, 0), font=_font(20))
    draw.text((40, 340), "FAKE / FOR LOCAL TESTING ONLY", fill=(160, 0, 0), font=_font(16))
    exif = image.getexif()
    gps = {
        1: "N",
        2: (43.0, 12.0, 0.0),
        3: "W",
        4: (71.0, 27.0, 0.0),
    }
    exif[0x8825] = gps
    exif[0x010E] = "GPS fixture for doc-shield tests"
    image.save(path, format="JPEG", quality=90, exif=exif)


def write_receipt_image(path: Path) -> None:
    image = Image.new("RGB", (480, 640), (255, 255, 255))
    draw = ImageDraw.Draw(image)
    draw.text((30, 30), "SYNTHETIC RECEIPT", fill=(0, 0, 0), font=_font(24))
    draw.text((30, 80), "NOT A REAL PURCHASE", fill=(160, 0, 0), font=_font(16))
    draw.text((30, 130), "Card: 4111 1111 1111 1111", fill=(0, 0, 0), font=_font(18))
    draw.text((30, 170), "Total: $0.00", fill=(0, 0, 0), font=_font(18))
    # Finder-style squares stand in for a QR without encoding a real payload.
    for origin in ((340, 500), (340, 560), (400, 500)):
        x, y = origin
        draw.rectangle((x, y, x + 36, y + 36), outline=(0, 0, 0), width=3)
        draw.rectangle((x + 10, y + 10, x + 26, y + 26), fill=(0, 0, 0))
    image.save(path, format="PNG")


def _write_pdf(path: Path, content: str, info: dict[str, str]) -> None:
    stream = content.encode("latin-1")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        (
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
            b"/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>"
        ),
        b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        _info_object(info),
    ]
    offsets = [0]
    chunks = [b"%PDF-1.4\n"]
    position = len(chunks[0])
    for index, obj in enumerate(objects, start=1):
        offsets.append(position)
        piece = f"{index} 0 obj\n".encode("ascii") + obj + b"\nendobj\n"
        chunks.append(piece)
        position += len(piece)
    xref_start = position
    xref = [b"xref\n0 7\n0000000000 65535 f \n"]
    for offset in offsets[1:]:
        xref.append(f"{offset:010d} 00000 n \n".encode("ascii"))
    trailer = (
        b"trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\n"
        + f"startxref\n{xref_start}\n%%EOF\n".encode("ascii")
    )
    path.write_bytes(b"".join(chunks + xref + [trailer]))


def _info_object(info: dict[str, str]) -> bytes:
    parts = []
    for key, value in info.items():
        parts.append(f"/{key} ({value})")
    return ("<< " + " ".join(parts) + " >>").encode("latin-1")


def generate_all(directory: Path | None = None) -> dict[str, Path]:
    dest = directory or ROOT
    dest.mkdir(parents=True, exist_ok=True)
    files = {
        "w2": dest / "synthetic_w2_overlay.pdf",
        "statement": dest / "synthetic_statement.pdf",
        "id": dest / "synthetic_id.jpg",
        "receipt": dest / "synthetic_receipt.png",
    }
    write_overlay_pdf(files["w2"])
    write_clean_text_pdf(files["statement"])
    write_id_image(files["id"])
    write_receipt_image(files["receipt"])
    (dest / "README.md").write_text(
        "Synthetic fixtures only. These files contain fake identifiers "
        "and must never be replaced with real PII.\n",
        encoding="utf-8",
    )
    return files


if __name__ == "__main__":
    generate_all()
    print(f"Wrote synthetic fixtures to {ROOT}")
