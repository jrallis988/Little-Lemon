"""Local blast-radius ledger and containment checklist."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

DEFAULT_LEDGER = Path(".doc-shield") / "ledger.json"

PLAYBOOK = {
    "ssn": [
        "Place a credit freeze with Equifax, Experian, and TransUnion.",
        "File an identity-theft report if the SSN was confirmed exposed.",
        "Watch tax, benefits, and employment accounts for misuse.",
    ],
    "card": [
        "Freeze or lock the card in the issuer app.",
        "Request a reissue with a new number.",
        "Review recent charges and dispute unknowns.",
    ],
    "account": [
        "Rotate the account password and revoke active sessions.",
        "Enable phishing-resistant MFA.",
        "Notify the institution that statements or numbers leaked.",
    ],
    "id": [
        "Ask the issuer whether the ID number should be reissued.",
        "Avoid sending replacement photos through email or consumer AI tools.",
    ],
    "keys": [
        "Rotate API keys, recovery codes, and device tokens.",
        "Revoke unused sessions and app passwords.",
    ],
    "default": [
        "List every account tied to the exposed identity.",
        "Rotate credentials and freeze payment instruments first.",
        "Queue takedown or correction requests for leaked copies.",
    ],
}


def empty_ledger() -> dict[str, Any]:
    return {"identities": {}}


def load_ledger(path: Path | None = None) -> dict[str, Any]:
    ledger_path = path or DEFAULT_LEDGER
    if not ledger_path.exists():
        return empty_ledger()
    data = json.loads(ledger_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or "identities" not in data:
        raise ValueError(f"Ledger is malformed: {ledger_path}")
    return data


def save_ledger(data: dict[str, Any], path: Path | None = None) -> Path:
    ledger_path = path or DEFAULT_LEDGER
    ledger_path.parent.mkdir(parents=True, exist_ok=True)
    ledger_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    return ledger_path


def add_identity(name: str, path: Path | None = None) -> dict[str, Any]:
    ledger = load_ledger(path)
    ledger["identities"].setdefault(name, {"accounts": {}})
    save_ledger(ledger, path)
    return ledger


def add_account(identity: str, account: str, kind: str = "default", path: Path | None = None) -> dict[str, Any]:
    ledger = add_identity(identity, path)
    ledger["identities"][identity]["accounts"].setdefault(
        account, {"kind": kind, "artifacts": [], "steps": PLAYBOOK.get(kind, PLAYBOOK["default"])}
    )
    save_ledger(ledger, path)
    return ledger


def add_artifact(
    identity: str,
    account: str,
    artifact: str,
    kind: str = "default",
    path: Path | None = None,
) -> dict[str, Any]:
    ledger = add_account(identity, account, kind=kind, path=path)
    artifacts = ledger["identities"][identity]["accounts"][account]["artifacts"]
    if artifact not in artifacts:
        artifacts.append(artifact)
    save_ledger(ledger, path)
    return ledger


def containment_checklist(path: Path | None = None) -> str:
    ledger = load_ledger(path)
    lines = ["# Containment playbook", ""]
    identities = ledger.get("identities", {})
    if not identities:
        lines.append("No identities recorded yet.")
        lines.append("")
        return "\n".join(lines)
    for identity, payload in identities.items():
        lines.append(f"## {identity}")
        accounts = payload.get("accounts", {})
        if not accounts:
            lines.append("- Add accounts exposed with this identity.")
            continue
        for account, details in accounts.items():
            lines.append(f"### {account} ({details.get('kind', 'default')})")
            artifacts = details.get("artifacts") or ["(no artifacts listed)"]
            for artifact in artifacts:
                lines.append(f"- Exposed artifact: {artifact}")
            for step in details.get("steps") or PLAYBOOK["default"]:
                lines.append(f"- [ ] {step}")
            lines.append("")
    return "\n".join(lines)
