---
name: documentary-qa
description: Audit documentary facts, source provenance, reconstructions, continuity, captions, sound and final render.
---
# Documentary QA

Perform historical/editorial and technical/visual audits. A clean render can still be misleading.

Historical audit: every factual narration line maps to sources; source titles/creators/URLs/dates are accurate; event date is not confused with publication date; disputed accounts and estimates are qualified; no fabricated quotations/dialogue/private thoughts/motives; every asset has creator/source/rights/represented-date metadata; archival stills are not falsely captioned; reconstructions, reenactments and AI images have visible labels.

Visual audit: check clothing, architecture, tools, maps, flags, materials and settings for anachronisms; continuity; aspect ratio; readable dates, credits and captions; safe margins; no unsupported modern props in period scenes.

Technical audit: run episode validation and lint/typecheck; render stills and full video; watch full cut with audio; check boundaries, sync, clipping, loudness, resolution, fps and duration.

Severity: BLOCKER = unsupported claim, missing rights, false archival label or broken render; MAJOR = anachronism, wrong date/location, unreadable source label or material sync error; MINOR = nonessential polish.

Do not sign off with blockers. Write QA.md with findings, fixes, uncertainty and exactly what was tested.