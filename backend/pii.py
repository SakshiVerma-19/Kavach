# backend/pii.py
"""Server-side PII masking applied to API responses for PII-masked roles.

Masking used to live only in the browser (`maskPII` in
`src/data/crimeDatabase.ts`). It is enforced here server-side; the frontend
keeps its own copy purely as defense-in-depth for offline/mock mode.

The core text scrubbing (`mask_pii_text`) mirrors the original `maskPII`
regexes + hardcoded name list so outputs stay consistent, and additionally
masks `+91 <10-digit>` phone formatting seen in the shipped database.
"""
from __future__ import annotations

import re
from typing import Any, Iterable

# Same list as src/data/crimeDatabase.ts maskPII().namesToMask.
NAMES_TO_MASK = [
    "Rajesh Kumar", "Vikram Hegde", "Amit Shah", "Sanjay Dutt", "Priyadh Nair",
    "Munna Bhai", "Jagdish Rao", "Harish Murthy", "Venkatesh Prasad", "Sudha Murthy",
]

_PHONE_SPACED = re.compile(r"(\+91\s\d{2})\d{3}\s\d{5}")
_BANK_11 = re.compile(r"(\b\d{4})\d{4}(\d{3}\b)")
# Shipped DB format: +91 9XXXXXXXXX (no space inside national number)
_PHONE_COMPACT = re.compile(r"(\+91\s?\d{2})\d{8}\b")

PHONE_FIELDS = {"PhoneNo", "Phone", "AccusedPhone", "VictimPhone", "ContactNo"}

# Person-name fields masked server-side for PII-masked roles (Analyst).
NAME_FIELDS = {
    "AccusedName", "VictimName", "ComplainantName", "HolderName", "OwnerName",
    "SenderName", "ReceiverName", "IO",
}


def _mask_name_part(part: str) -> str:
    if len(part) <= 2:
        return part
    return part[0] + "*" * (len(part) - 2) + part[-1]


def mask_pii_text(text: str) -> str:
    """Scrub phones, 11-digit accounts, and known names from free text.

    Matches original `maskPII` outputs, plus `+91 9XXXXXXXXX` masking.
    """
    if text is None:
        return text
    masked = str(text)
    masked = _PHONE_SPACED.sub(lambda m: m.group(1) + "*** *****", masked)
    masked = _PHONE_COMPACT.sub(lambda m: m.group(1) + "*** *****", masked)
    masked = _BANK_11.sub(lambda m: m.group(1) + "****" + m.group(2), masked)
    for name in NAMES_TO_MASK:
        parts = name.split(" ")
        masked_name = " ".join(_mask_name_part(p) for p in parts)
        masked = re.sub(re.escape(name), masked_name, masked, flags=re.IGNORECASE)
    return masked


def mask_name(value: str) -> str:
    """Mask a person name token-wise, preserving first/last letter."""
    parts = str(value).split(" ")
    return " ".join(_mask_name_part(p) for p in parts)


def mask_phone(value: Any) -> Any:
    """Mask a dedicated phone field, preserving country code + first 2 digits."""
    if value is None:
        return None
    s = str(value).strip()
    if not s:
        return value
    m = re.match(r"^(\+\d{1,3})\s*", s)
    prefix = (m.group(1) + " ") if m else ""
    rest = s[m.end():] if m else s
    digits = [c for c in rest if c.isdigit()]
    kept = "".join(digits[:2])
    return prefix + kept + "*** *****"


def mask_pii_obj(obj: Any, *, _key: str = "") -> Any:
    """Recursively mask PII in a JSON-able structure.

    Person names are masked in named fields, scrubbed from hardcoded known
    names, AND scrubbed wherever any collected name string appears inside
    free-text values (e.g. BriefFacts / ModusOperandi).
    """
    names: set = set(NAMES_TO_MASK)
    _collect_names(obj, names)
    return _mask_obj(obj, _key=_key, names=names)


def _collect_names(obj: Any, acc: set) -> None:
    """Gather raw person-name values from NAME_FIELDS keys in `obj`."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in NAME_FIELDS and isinstance(v, str) and v.strip():
                acc.add(v.strip())
            _collect_names(v, acc)
    elif isinstance(obj, list):
        for x in obj:
            _collect_names(x, acc)


def _mask_obj(obj: Any, *, _key: str, names: set) -> Any:
    if isinstance(obj, dict):
        out = {}
        for k, v in obj.items():
            if isinstance(v, str) and k in PHONE_FIELDS:
                out[k] = mask_phone(v)
            elif k in PHONE_FIELDS and v is None:
                out[k] = v
            elif isinstance(v, str) and k in NAME_FIELDS and v.strip():
                out[k] = mask_name(v)
            else:
                out[k] = _mask_obj(v, _key=k, names=names)
        return out
    if isinstance(obj, list):
        return [_mask_obj(x, _key=_key, names=names) for x in obj]
    if isinstance(obj, str):
        return mask_known_names(mask_pii_text(obj), names)
    return obj


def mask_known_names(text: str, names: Iterable[Any]) -> str:
    """Mask every occurrence of each given person-name in `text`.

    Longest names first so e.g. "Rajesh Kumar" is masked before "Rajesh".
    Complements `mask_pii_text`, which only scrubs a hardcoded name list,
    by scrubbing names actually pulled from the database record.
    """
    if not text:
        return text
    cleaned = sorted(
        {str(n).strip() for n in names if n and len(str(n).strip()) > 1},
        key=len,
        reverse=True,
    )
    out = str(text)
    for name in cleaned:
        out = re.sub(re.escape(name), lambda m: mask_name(m.group(0)), out, flags=re.IGNORECASE)
    return out


def mask_for_user(obj: Any, *, mask: bool) -> Any:
    return mask_pii_obj(obj) if mask else obj
