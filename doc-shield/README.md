# doc-shield (v0.1)

Local-first document sanitizer and personal data firewall. Raw files stay on the device. There are no accounts and no cloud sync.

Standard black-box PDF redactions and casual shredding leave hidden text, metadata, and reconstructable scraps. `doc-shield` treats a leak as a fire with three stages:

1. **Before:** flatten pages to images, strip metadata, flag PII before physical disposal, write a SHA-256 receipt.
2. **During:** swap sensitive strings for dummy tokens before a prompt is pasted into an external AI tool, then restore locally.
3. **After:** keep a local blast-radius ledger and print a containment checklist.

This is a defensive personal tool. It does not promise that a file is unrecoverable, and it does not hide text that is still visible on the page.

## Trust boundary

- Trusted: this machine, local disk, local OCR.
- Untrusted: third-party AI APIs, cloud storage, email, trash and recycling.

## Requirements

- Python 3.10+
- `poppler-utils` (`pdftoppm`, `pdftotext`, `pdfinfo`)
- `mat2` 0.15.0 or newer
- Optional: `tesseract-ocr` for PII-zone previews and OCR checks

On Debian/Ubuntu:

```bash
sudo apt-get install poppler-utils mat2 tesseract-ocr
```

On macOS, if you call ExifTool directly, keep it at 13.50 or newer. The default path uses mat2.

## Install

```bash
cd doc-shield
python3 -m venv --system-site-packages .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

`mat2` needs system GI bindings, which is why the virtualenv uses `--system-site-packages`.

## One input, one output

```bash
doc-shield sanitize path/to/statement.pdf
```

Writes `statement.sanitized.pdf` plus `statement.sanitized.receipt.json` and `.md`.

The sanitizer:

- rasterizes every page (this drops hidden PDF text layers, comments, and revision history)
- injects light noise
- rewrites an image-only PDF or a metadata-free image
- scrubs leftovers with mat2
- refuses to succeed if hidden text or metadata remain

Visible names, numbers, and photos are still visible after sanitizing. Mask those before you share or shred.

## Other v0.1 commands

```bash
# Flag PII zones and print a physical-disposal checklist
doc-shield flag path/to/id.jpg

# Keep PII on this machine when drafting an AI prompt
echo "SSN 000-12-3456" | doc-shield proxy tokenize
echo "Look up [SSN_1]" | doc-shield proxy restore

# Local blast-radius ledger
doc-shield ledger init
doc-shield ledger add-identity "Household"
doc-shield ledger add-account "Household" "Example Bank" --kind account
doc-shield ledger add-artifact "Household" "Example Bank" "march-statement.pdf"
doc-shield ledger checklist
```

## Tests and synthetic benchmark

Fixtures in `benchmarks/synthetic_docs/` are fake. Do not replace them with real documents.

```bash
python benchmarks/generate_synthetic.py
pytest
python benchmarks/run_redteam.py
```

The benchmark measures residual hidden text, metadata, and masked-page OCR on synthetic files. It does not reconstruct shredded fragments.

Pass gate for hidden channels: overlay controls may still leak; sanitized PDFs must yield 0 hidden-text bytes and clean metadata.

## Out of scope

- Training a model
- Cloud sync of raw documents
- A guarantee of perfect physical destruction
