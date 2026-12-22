"""Rasterize documents so hidden text layers, comments, and revisions cannot survive."""

from __future__ import annotations

from pathlib import Path

from pdf2image import convert_from_path
from PIL import Image, ImageEnhance

PDF_SUFFIXES = {".pdf"}
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".webp", ".bmp"}
SUPPORTED_SUFFIXES = PDF_SUFFIXES | IMAGE_SUFFIXES


class FlattenError(RuntimeError):
    """Raised when a document cannot be flattened."""


def is_pdf(path: Path) -> bool:
    return path.suffix.lower() in PDF_SUFFIXES


def is_image(path: Path) -> bool:
    return path.suffix.lower() in IMAGE_SUFFIXES


def load_pages(path: Path, dpi: int = 200) -> list[Image.Image]:
    suffix = path.suffix.lower()
    if suffix in PDF_SUFFIXES:
        try:
            pages = convert_from_path(str(path), dpi=dpi)
        except Exception as exc:  # pdf2image raises a variety of poppler errors
            raise FlattenError(f"Could not rasterize PDF: {path}") from exc
        if not pages:
            raise FlattenError(f"PDF contained no pages: {path}")
        return [page.convert("RGB") for page in pages]
    if suffix in IMAGE_SUFFIXES:
        try:
            with Image.open(path) as image:
                image.load()
                frames: list[Image.Image] = []
                index = 0
                while True:
                    frames.append(image.convert("RGB"))
                    index += 1
                    try:
                        image.seek(index)
                    except EOFError:
                        break
                return frames
        except Exception as exc:
            raise FlattenError(f"Could not read image: {path}") from exc
    raise FlattenError(
        f"Unsupported file type '{path.suffix}'. Use PDF or a common image format."
    )


def inject_noise(image: Image.Image, sigma: float = 8.0) -> Image.Image:
    """Blend light sensor-style noise into a flattened page.

    Noise does not hide visible text. It only adds entropy after rasterization
    so leftover compression artifacts are less useful as a reconstruction cue.
    """
    noise = Image.effect_noise(image.size, sigma).convert("RGB")
    return Image.blend(image.convert("RGB"), noise, 0.04)


def normalize_page(image: Image.Image, noise: bool = True) -> Image.Image:
    page = image.convert("RGB")
    # Drop any palette/ICC leftovers by round-tripping through raw pixels.
    page = Image.frombytes("RGB", page.size, page.tobytes())
    if noise:
        page = inject_noise(page)
        page = ImageEnhance.Sharpness(page).enhance(1.02)
    return page


def write_image_only_pdf(pages: list[Image.Image], dest: Path, dpi: int) -> None:
    if not pages:
        raise FlattenError("No pages to write")
    dest.parent.mkdir(parents=True, exist_ok=True)
    first, rest = pages[0], pages[1:]
    first.save(
        dest,
        format="PDF",
        save_all=True,
        append_images=rest,
        resolution=float(dpi),
    )


def write_image(page: Image.Image, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    suffix = dest.suffix.lower()
    if suffix in {".jpg", ".jpeg"}:
        page.save(dest, format="JPEG", quality=90, optimize=True)
    elif suffix == ".png":
        page.save(dest, format="PNG", optimize=True)
    elif suffix in {".tif", ".tiff"}:
        page.save(dest, format="TIFF")
    elif suffix == ".webp":
        page.save(dest, format="WEBP", quality=90)
    elif suffix == ".bmp":
        page.save(dest, format="BMP")
    else:
        page.save(dest.with_suffix(".png"), format="PNG", optimize=True)


def flatten_document(
    source: Path,
    dest: Path,
    *,
    dpi: int = 200,
    noise: bool = True,
) -> list[Image.Image]:
    pages = [normalize_page(page, noise=noise) for page in load_pages(source, dpi=dpi)]
    if dest.suffix.lower() == ".pdf" or is_pdf(source):
        write_image_only_pdf(pages, dest if dest.suffix.lower() == ".pdf" else dest.with_suffix(".pdf"), dpi)
    else:
        write_image(pages[0], dest)
    return pages
