"""One input, one sanitized output, plus a local destruction receipt."""

from __future__ import annotations

from pathlib import Path

from doc_shield.flatten import FlattenError, SUPPORTED_SUFFIXES, flatten_document, is_pdf
from doc_shield.inspect import residual_pass, residual_report
from doc_shield.receipt import build_receipt, write_receipt
from doc_shield.scrub import ScrubError, mat2_version, scrub_metadata


class SanitizeError(RuntimeError):
    """Raised when sanitization cannot complete."""


def default_output_path(source: Path) -> Path:
    if is_pdf(source):
        return source.with_name(f"{source.stem}.sanitized.pdf")
    suffix = source.suffix.lower() or ".png"
    if suffix == ".jpeg":
        suffix = ".jpg"
    return source.with_name(f"{source.stem}.sanitized{suffix}")


def sanitize_file(
    source: Path,
    output: Path | None = None,
    *,
    dpi: int = 200,
    noise: bool = True,
    receipt_dir: Path | None = None,
) -> dict[str, object]:
    source = source.expanduser().resolve()
    if not source.is_file():
        raise SanitizeError(f"Input file not found: {source}")
    if source.suffix.lower() not in SUPPORTED_SUFFIXES:
        raise SanitizeError(
            f"Unsupported file type '{source.suffix}'. Use PDF, PNG, JPEG, TIFF, WEBP, or BMP."
        )

    dest = (output or default_output_path(source)).expanduser().resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)

    try:
        flatten_document(source, dest, dpi=dpi, noise=noise)
        scrub_metadata(dest)
    except (FlattenError, ScrubError) as exc:
        raise SanitizeError(str(exc)) from exc

    residual = residual_report(dest)
    method = "flatten+noise+mat2" if noise else "flatten+mat2"
    receipt = build_receipt(
        source=source,
        output=dest,
        method=method,
        extra={
            "dpi": dpi,
            "noise": noise,
            "mat2_version": ".".join(str(part) for part in mat2_version()),
            "residual": {
                "hidden_text_bytes": residual["hidden_text_bytes"],
                "metadata_clean": residual["metadata_clean"],
            },
            "notes": (
                "Sanitized locally. Hidden text layers and metadata were removed by "
                "rasterizing pages and rewriting the file. Visible content on the page "
                "is still visible and must be masked separately before sharing or shredding."
            ),
        },
    )
    stem_dir = receipt_dir.expanduser().resolve() if receipt_dir else dest.parent
    json_path, md_path = write_receipt(receipt, stem_dir / dest.stem)
    if not residual_pass(dest):
        raise SanitizeError(
            f"Sanitized file still has residual hidden text or metadata: {dest}"
        )
    return {
        "output": dest,
        "receipt_json": json_path,
        "receipt_md": md_path,
        "receipt": receipt,
    }
