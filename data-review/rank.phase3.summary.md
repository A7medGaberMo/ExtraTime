# Rank Questions (`data/rank/`) — Phase 3 Reconciliation Summary

- **Original dataset (`data/rank/**/*.json`, 8 files, untouched):** 280 questions
- **Cleaned dataset ([rank.cleaned.json](file:///e:/Projects/Sparks/ExtraTime/data-review/rank.cleaned.json)):** 205 questions
- **Verified dataset ([rank.verified.json](file:///e:/Projects/Sparks/ExtraTime/data-review/rank.verified.json)):** 205 questions

## Requested Phase 3 Counts

| Category | Count | Notes |
|---|---:|---|
| **Kept as-is (unchanged across Phase 1 & Phase 2)** | **16** | Identical across original, cleaned, and verified |
| **Fixed for language / normalization (Phase 1)** | **133** | 57 language-only + 15 also time-anchored + 60 also fact-corrected + 1 also unverifiable (`428` field-level edits recorded in [rank.changes.md](file:///e:/Projects/Sparks/ExtraTime/data-review/rank.changes.md)) |
| **Corrected for facts (Phase 2)** | **100** | `66` `OUTDATED` + `34` `WRONG` (`40` fact-only + `60` also edited in Phase 1; includes `52` questions with Rank 1→5 reordering or entity replacement) |
| **Time-anchored only (`VERIFIED`, Phase 2)** | **30** | Added `(as of December 2026)` / `(حتى ديسمبر 2026)` (`15` anchor-only + `15` also edited in Phase 1) |
| **Removed (Phase 1 duplicates)** | **75** | Exact & near-duplicate ranking questions consolidated across the 8 Rank source files |
| **Still unverifiable** | **2** | `rank-0050` (PL career fouls) and `rank-0145` (Bundesliga career assists) — flagged for replacement or removal in Phase 4 |

### Exact Disjoint Reconciliation (Sums to 280 Original Questions)
- `75` Removed duplicates (Phase 1)
- `16` Kept strictly as-is
- `57` Fixed for language / normalization only
- `15` Time-anchored only (`VERIFIED`)
- `40` Corrected for facts only (`OUTDATED` / `WRONG`)
- `15` Fixed for language + time-anchored
- `60` Fixed for language + corrected for facts
- `2` Still `UNVERIFIABLE` (`1` unchanged except December 2026 anchor + `1` also edited in Phase 1)
- **Total:** `75 + 16 + 57 + 15 + 40 + 15 + 60 + 2 = 280` (`205` in `rank.verified.json`)

## Category Distribution (`rank.verified.json`)

| Category | Count | Share |
|---|---:|---:|
| `players` | 89 | 43.4% |
| `competitions` | 39 | 19.0% |
| `seasons` | 37 | 18.0% |
| `clubs` | 29 | 14.1% |
| `transfers` | 11 | 5.4% |
| **Total** | **205** | **100%** |

## Coverage by Original File (`data/rank/`)

| File | Original | Removed (Duplicates) | Surviving (`rank.verified.json`) |
|---|---:|---:|---:|
| `players/modern-superstars.json` | 81 | 29 | 52 |
| `players/legends-and-icons.json` | 18 | 6 | 12 |
| `players/transfer-market-records.json` | 20 | 8 | 12 |
| `players/defenders-and-goalkeepers.json` | 21 | 6 | 15 |
| `players/playmakers-and-creators.json` | 11 | 2 | 9 |
| `clubs/club-records-and-dynasties.json` | 31 | 2 | 29 |
| `competitions/world-cup-and-international.json` | 55 | 16 | 39 |
| `seasons/legendary-campaigns.json` | 43 | 6 | 37 |
| **Total** | **280** | **75** | **205** |

> **Notes before Phase 4 / Merge:**
> 1. Two `UNVERIFIABLE` questions (`rank-0050` PL fouls, `rank-0145` Bundesliga assists) remain in `rank.verified.json` per your Phase 2 approval so we can cleanly drop and replace them with dual-source verified Rank questions in Phase 4.
> 2. Across the `31` entity swaps introduced during Phase 2, pre-existing verified `primaryUrl` entries were reused when present in the Rank bank, and `16` newly introduced swap answers use schema-valid `media` objects with `type` + `fallbackText` (no mismatched images from replaced players/clubs).
