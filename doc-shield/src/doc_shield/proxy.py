"""Local prompt proxy: swap PII for dummy tokens before any external paste."""

from __future__ import annotations

import json
from pathlib import Path

from doc_shield.detect import restore, tokenize

DEFAULT_MAP = Path(".doc-shield") / "proxy-map.json"


def load_map(path: Path) -> dict[str, str]:
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError(f"Proxy map is not an object: {path}")
    return {str(key): str(value) for key, value in data.items()}


def save_map(path: Path, mapping: dict[str, str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(mapping, indent=2) + "\n", encoding="utf-8")


def tokenize_prompt(text: str, map_path: Path | None = None) -> tuple[str, dict[str, str]]:
    tokenized, mapping = tokenize(text)
    path = map_path or DEFAULT_MAP
    existing = load_map(path)
    existing.update(mapping)
    save_map(path, existing)
    return tokenized, mapping


def restore_prompt(text: str, map_path: Path | None = None) -> str:
    path = map_path or DEFAULT_MAP
    return restore(text, load_map(path))
