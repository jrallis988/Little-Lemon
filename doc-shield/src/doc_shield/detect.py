"""Local PII pattern detection for flagging and prompt tokenization."""

from __future__ import annotations

import re
from dataclasses import dataclass

SSN_RE = re.compile(r"\b\d{3}-\d{2}-\d{4}\b")
CARD_RE = re.compile(r"\b(?:\d[ -]*?){13,19}\b")
ACCOUNT_RE = re.compile(r"\b\d{8,17}\b")
EMAIL_RE = re.compile(r"\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b", re.I)
PHONE_RE = re.compile(r"\b(?:\+1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b")
ROUTING_RE = re.compile(r"\b\d{9}\b")

PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("SSN", SSN_RE),
    ("EMAIL", EMAIL_RE),
    ("PHONE", PHONE_RE),
    ("CARD", CARD_RE),
    ("ACCOUNT", ACCOUNT_RE),
]


@dataclass(frozen=True)
class Match:
    kind: str
    value: str
    start: int
    end: int


def find_pii(text: str) -> list[Match]:
    found: list[Match] = []
    occupied: list[tuple[int, int]] = []

    def overlaps(start: int, end: int) -> bool:
        return any(start < other_end and end > other_start for other_start, other_end in occupied)

    for kind, pattern in PATTERNS:
        for match in pattern.finditer(text):
            value = match.group(0)
            if kind == "CARD" and not _looks_like_card(value):
                continue
            if kind == "ACCOUNT" and (SSN_RE.fullmatch(value) or PHONE_RE.fullmatch(value)):
                continue
            if overlaps(match.start(), match.end()):
                continue
            found.append(Match(kind, value, match.start(), match.end()))
            occupied.append((match.start(), match.end()))
    found.sort(key=lambda item: item.start)
    return found


def _looks_like_card(value: str) -> bool:
    digits = re.sub(r"\D", "", value)
    return 13 <= len(digits) <= 19


def tokenize(text: str) -> tuple[str, dict[str, str]]:
    matches = find_pii(text)
    mapping: dict[str, str] = {}
    counters: dict[str, int] = {}
    pieces: list[str] = []
    cursor = 0
    for match in matches:
        pieces.append(text[cursor : match.start])
        counters[match.kind] = counters.get(match.kind, 0) + 1
        token = f"[{match.kind}_{counters[match.kind]}]"
        mapping[token] = match.value
        pieces.append(token)
        cursor = match.end
    pieces.append(text[cursor:])
    return "".join(pieces), mapping


def restore(text: str, mapping: dict[str, str]) -> str:
    restored = text
    for token, value in sorted(mapping.items(), key=lambda item: len(item[0]), reverse=True):
        restored = restored.replace(token, value)
    return restored
