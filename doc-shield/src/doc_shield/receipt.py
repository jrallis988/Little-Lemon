"""SHA-256 destruction receipts for sanitized or disposed documents."""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def build_receipt(
    *,
    source: Path,
    output: Path | None,
    method: str,
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    receipt: dict[str, Any] = {
        "tool": "doc-shield",
        "version": "0.1.0",
        "created_at": utc_now(),
        "method": method,
        "source_path": str(source),
        "source_sha256": sha256_file(source),
        "source_bytes": source.stat().st_size,
    }
    if output is not None and output.exists():
        receipt["output_path"] = str(output)
        receipt["output_sha256"] = sha256_file(output)
        receipt["output_bytes"] = output.stat().st_size
        receipt["hash_changed"] = receipt["source_sha256"] != receipt["output_sha256"]
    if extra:
        receipt.update(extra)
    return receipt


def write_receipt(receipt: dict[str, Any], dest_stem: Path) -> tuple[Path, Path]:
    dest_stem.parent.mkdir(parents=True, exist_ok=True)
    json_path = dest_stem.parent / f"{dest_stem.name}.receipt.json"
    md_path = dest_stem.parent / f"{dest_stem.name}.receipt.md"
    json_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(render_markdown(receipt), encoding="utf-8")
    return json_path, md_path


def render_markdown(receipt: dict[str, Any]) -> str:
    lines = [
        "# doc-shield destruction receipt",
        "",
        f"- Created: `{receipt.get('created_at', '')}`",
        f"- Method: `{receipt.get('method', '')}`",
        f"- Source: `{receipt.get('source_path', '')}`",
        f"- Source SHA-256: `{receipt.get('source_sha256', '')}`",
    ]
    if receipt.get("output_sha256"):
        lines.extend(
            [
                f"- Output: `{receipt.get('output_path', '')}`",
                f"- Output SHA-256: `{receipt.get('output_sha256', '')}`",
                f"- Hash changed: `{receipt.get('hash_changed', '')}`",
            ]
        )
    residual = receipt.get("residual")
    if isinstance(residual, dict):
        lines.append("- Residual checks:")
        for key, value in residual.items():
            lines.append(f"  - {key}: `{value}`")
    notes = receipt.get("notes")
    if notes:
        lines.extend(["", str(notes)])
    lines.append("")
    return "\n".join(lines)
