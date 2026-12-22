"""Strip residual metadata with mat2 after rasterization."""

from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

MIN_MAT2_VERSION = (0, 15, 0)


class ScrubError(RuntimeError):
    """Raised when metadata cannot be removed."""


def _parse_version(text: str) -> tuple[int, ...]:
    match = re.search(r"(\d+)\.(\d+)\.(\d+)", text)
    if not match:
        match = re.search(r"(\d+)\.(\d+)", text)
        if not match:
            return (0, 0, 0)
        return (int(match.group(1)), int(match.group(2)), 0)
    return tuple(int(part) for part in match.groups())


def mat2_bin() -> str:
    path = shutil.which("mat2")
    if not path:
        raise ScrubError(
            "mat2 is required for metadata scrubbing. Install mat2 0.15.0 or newer."
        )
    return path


def mat2_version() -> tuple[int, ...]:
    result = subprocess.run(
        [mat2_bin(), "--version"],
        check=False,
        capture_output=True,
        text=True,
    )
    output = (result.stdout or "") + (result.stderr or "")
    return _parse_version(output)


def require_mat2() -> tuple[int, ...]:
    version = mat2_version()
    if version < MIN_MAT2_VERSION:
        raise ScrubError(
            f"mat2 {'.'.join(map(str, version))} is too old; need 0.15.0 or newer."
        )
    return version


def show_metadata(path: Path) -> str:
    result = subprocess.run(
        [mat2_bin(), "--show", str(path)],
        check=False,
        capture_output=True,
        text=True,
    )
    return ((result.stdout or "") + (result.stderr or "")).strip()


_STRUCTURAL_PDF_KEYS = {"format", "creation-date", "mod-date"}


def metadata_is_clean(path: Path) -> bool:
    report = show_metadata(path)
    lowered = report.lower()
    if "no metadata found" in lowered:
        return True
    residual: list[str] = []
    for line in report.splitlines():
        stripped = line.strip()
        if not stripped or stripped.lower().startswith("[+] metadata"):
            continue
        if ":" not in stripped:
            residual.append(stripped)
            continue
        key, value = stripped.split(":", 1)
        key = key.strip().lower()
        value = value.strip()
        # mat2/poppler report PDF structure fields even after a successful scrub.
        if key in _STRUCTURAL_PDF_KEYS and value in {"", "-1"}:
            continue
        if key == "format" and value.upper().startswith("PDF-"):
            continue
        residual.append(stripped)
    return not residual


def scrub_metadata(path: Path) -> Path:
    require_mat2()
    result = subprocess.run(
        [mat2_bin(), "--inplace", str(path)],
        check=False,
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        detail = (result.stderr or result.stdout or "unknown mat2 error").strip()
        raise ScrubError(f"mat2 failed on {path}: {detail}")
    return path
