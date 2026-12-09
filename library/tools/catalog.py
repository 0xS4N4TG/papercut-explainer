#!/usr/bin/env python3
"""Regenerate the documentary kit index."""
from pathlib import Path
import re
LIB = Path(__file__).resolve().parents[1]
KIT = LIB / "documentary" / "kit"
OUT = LIB / "documentary" / "CATALOG.md"
rows = ["# Documentary kit catalog (generated)", "", "Read this index before opening component source.", ""]
for path in sorted(KIT.rglob("*.tsx")) + sorted(KIT.rglob("*.ts")):
    if path.name == "index.ts":
        continue
    source = path.read_text(encoding="utf-8")
    names = re.findall(r"export\s+(?:const|function|class|type|interface)\s+([A-Za-z0-9_]+)", source)
    if names:
        rows += ["## " + str(path.relative_to(KIT)), "", ", ".join(names), ""]
OUT.write_text("\n".join(rows).rstrip() + "\n", encoding="utf-8")
print("documentary catalog:", OUT)
