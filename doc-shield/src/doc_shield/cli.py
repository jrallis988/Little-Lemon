"""Command-line entry point for doc-shield."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from doc_shield.flag import flag_document
from doc_shield.ledger import (
    add_account,
    add_artifact,
    add_identity,
    containment_checklist,
    save_ledger,
    empty_ledger,
)
from doc_shield.pipeline import SanitizeError, sanitize_file
from doc_shield.proxy import restore_prompt, tokenize_prompt
from doc_shield.receipt import sha256_file


def _read_text(value: str | None) -> str:
    if value is not None:
        return value
    return sys.stdin.read()


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="doc-shield",
        description="Local-first document sanitizer and personal data firewall.",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sanitize = sub.add_parser("sanitize", help="Flatten, scrub, and receipt one file")
    sanitize.add_argument("file", type=Path)
    sanitize.add_argument("--out", type=Path, default=None)
    sanitize.add_argument("--dpi", type=int, default=200)
    sanitize.add_argument("--no-noise", action="store_true")
    sanitize.add_argument("--receipt-dir", type=Path, default=None)

    flag = sub.add_parser("flag", help="Flag PII zones before physical disposal")
    flag.add_argument("file", type=Path)
    flag.add_argument("--out", type=Path, default=None)

    proxy = sub.add_parser("proxy", help="Tokenize or restore PII in a prompt")
    proxy_sub = proxy.add_subparsers(dest="proxy_command", required=True)
    tokenize = proxy_sub.add_parser("tokenize", help="Replace PII with local dummy tokens")
    tokenize.add_argument("--text", default=None)
    tokenize.add_argument("--map", dest="map_path", type=Path, default=None)
    restore = proxy_sub.add_parser("restore", help="Restore dummy tokens from the local map")
    restore.add_argument("--text", default=None)
    restore.add_argument("--map", dest="map_path", type=Path, default=None)

    ledger = sub.add_parser("ledger", help="Local blast-radius ledger")
    ledger_sub = ledger.add_subparsers(dest="ledger_command", required=True)
    ledger_sub.add_parser("init", help="Create an empty local ledger")
    ident = ledger_sub.add_parser("add-identity")
    ident.add_argument("name")
    account = ledger_sub.add_parser("add-account")
    account.add_argument("identity")
    account.add_argument("account")
    account.add_argument("--kind", default="default")
    artifact = ledger_sub.add_parser("add-artifact")
    artifact.add_argument("identity")
    artifact.add_argument("account")
    artifact.add_argument("artifact")
    ledger_sub.add_parser("checklist", help="Print the containment playbook")

    digest = sub.add_parser("hash", help="Print the SHA-256 of a local file")
    digest.add_argument("file", type=Path)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        if args.command == "sanitize":
            result = sanitize_file(
                args.file,
                args.out,
                dpi=args.dpi,
                noise=not args.no_noise,
                receipt_dir=args.receipt_dir,
            )
            print(result["output"])
            print(result["receipt_json"])
            return 0

        if args.command == "flag":
            result = flag_document(args.file, args.out)
            print(result["output"])
            for match in result["matches"]:
                print(f"{match.kind}\t{match.value}")
            print("Physical disposal:")
            for step in result["steps"]:
                print(f"- {step}")
            return 0

        if args.command == "proxy":
            text = _read_text(args.text)
            if args.proxy_command == "tokenize":
                tokenized, mapping = tokenize_prompt(text, args.map_path)
                sys.stdout.write(tokenized)
                if not tokenized.endswith("\n"):
                    sys.stdout.write("\n")
                print(f"# tokens: {len(mapping)}", file=sys.stderr)
                return 0
            restored = restore_prompt(text, args.map_path)
            sys.stdout.write(restored)
            if not restored.endswith("\n"):
                sys.stdout.write("\n")
            return 0

        if args.command == "ledger":
            if args.ledger_command == "init":
                path = save_ledger(empty_ledger())
                print(path)
                return 0
            if args.ledger_command == "add-identity":
                add_identity(args.name)
                print(args.name)
                return 0
            if args.ledger_command == "add-account":
                add_account(args.identity, args.account, kind=args.kind)
                print(args.account)
                return 0
            if args.ledger_command == "add-artifact":
                add_artifact(args.identity, args.account, args.artifact)
                print(args.artifact)
                return 0
            sys.stdout.write(containment_checklist())
            return 0

        if args.command == "hash":
            print(sha256_file(args.file))
            return 0
    except (SanitizeError, FileNotFoundError, ValueError) as exc:
        print(f"doc-shield: {exc}", file=sys.stderr)
        return 1

    parser.error("unknown command")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
