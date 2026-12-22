from __future__ import annotations

import json
import sys
from pathlib import Path

import pytest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(ROOT / "benchmarks"))

from generate_synthetic import HIDDEN_AUTHOR, HIDDEN_SSN, generate_all  # noqa: E402
from doc_shield.detect import find_pii, restore, tokenize  # noqa: E402
from doc_shield.inspect import extract_pdf_text, residual_pass  # noqa: E402
from doc_shield.ledger import add_artifact, containment_checklist  # noqa: E402
from doc_shield.pipeline import sanitize_file  # noqa: E402
from doc_shield.proxy import restore_prompt, tokenize_prompt  # noqa: E402
from doc_shield.receipt import sha256_file  # noqa: E402
from doc_shield.scrub import metadata_is_clean, show_metadata  # noqa: E402


@pytest.fixture()
def fixtures(tmp_path: Path) -> dict[str, Path]:
    return generate_all(tmp_path / "synthetic")


def test_overlay_pdf_still_leaks_hidden_text(fixtures: dict[str, Path]) -> None:
    text = extract_pdf_text(fixtures["w2"])
    assert HIDDEN_SSN in text
    raw = fixtures["w2"].read_bytes().decode("latin-1")
    assert HIDDEN_AUTHOR in raw


def test_sanitize_pdf_strips_hidden_text_and_metadata(fixtures: dict[str, Path], tmp_path: Path) -> None:
    output = tmp_path / "w2.sanitized.pdf"
    result = sanitize_file(fixtures["w2"], output)
    assert output.exists()
    assert extract_pdf_text(output).strip() == ""
    assert HIDDEN_SSN not in output.read_bytes().decode("latin-1", "ignore")
    assert HIDDEN_AUTHOR not in output.read_bytes().decode("latin-1", "ignore")
    assert metadata_is_clean(output)
    assert residual_pass(output)
    receipt = json.loads(Path(result["receipt_json"]).read_text(encoding="utf-8"))
    assert receipt["hash_changed"] is True
    assert receipt["source_sha256"] != receipt["output_sha256"]
    assert receipt["residual"]["hidden_text_bytes"] == 0


def test_sanitize_image_strips_exif_and_changes_hash(fixtures: dict[str, Path], tmp_path: Path) -> None:
    source = fixtures["id"]
    original_hash = sha256_file(source)
    with Image.open(source) as image:
        exif = image.getexif()
        assert exif.get(0x8825) or "GPS" in show_metadata(source)

    output = tmp_path / "id.sanitized.jpg"
    sanitize_file(source, output)
    assert sha256_file(output) != original_hash
    assert metadata_is_clean(output)
    with Image.open(output) as cleaned:
        assert not cleaned.getexif().get(0x8825)
        assert cleaned.info.get("exif") in (None, b"", b"Exif\x00\x00")


def test_hash_mismatch_on_change(fixtures: dict[str, Path], tmp_path: Path) -> None:
    output = tmp_path / "statement.sanitized.pdf"
    sanitize_file(fixtures["statement"], output)
    first = sha256_file(output)
    mutated = tmp_path / "statement.mutated.pdf"
    mutated.write_bytes(output.read_bytes() + b"\n%changed\n")
    assert sha256_file(mutated) != first


def test_proxy_never_emits_raw_pii(tmp_path: Path) -> None:
    prompt = f"Please summarize the return for SSN {HIDDEN_SSN} and email fake.person@example.test"
    map_path = tmp_path / "proxy-map.json"
    tokenized, mapping = tokenize_prompt(prompt, map_path)
    assert HIDDEN_SSN not in tokenized
    assert "fake.person@example.test" not in tokenized
    assert "[SSN_1]" in tokenized
    assert mapping["[SSN_1]"] == HIDDEN_SSN
    restored = restore_prompt(tokenized, map_path)
    assert HIDDEN_SSN in restored


def test_tokenize_round_trip() -> None:
    text = "Call 603-555-0148 about account 000111222"
    tokenized, mapping = tokenize(text)
    assert "603-555-0148" not in tokenized
    assert restore(tokenized, mapping) == text
    assert find_pii(text)


def test_ledger_checklist(tmp_path: Path) -> None:
    ledger_path = tmp_path / "ledger.json"
    add_artifact(
        "Synthetic Person",
        "Example Bank",
        "statement.pdf",
        kind="account",
        path=ledger_path,
    )
    checklist = containment_checklist(ledger_path)
    assert "Synthetic Person" in checklist
    assert "statement.pdf" in checklist
    assert "Rotate the account password" in checklist
