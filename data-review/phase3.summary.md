# Bank Questions — Phase 3 Reconciliation Summary

- **Original dataset (`data/bank/questions.json`, untouched):** 1,108 questions
- **Cleaned dataset (`data-review/questions.cleaned.json`):** 894 questions
- **Verified dataset (`data-review/questions.verified.json`):** 894 questions

## Requested Phase 3 Counts

| Category | Count | Notes |
|---|---:|---|
| **Kept as-is (unchanged across Phase 1 & Phase 2)** | **592** | Identical across original, cleaned, and verified |
| **Fixed for language (Phase 1)** | **146** | 120 language/alignment-only + 17 also time-anchored + 9 also fact-corrected (181 field edits total) |
| **Corrected for facts (Phase 2)** | **59** | 41 `WRONG` + 18 `OUTDATED` (50 fact-only + 9 also edited in Phase 1; includes 15 `correctId`/`options` updates) |
| **Time-anchored only (`VERIFIED`, Phase 2)** | **123** | Added season or `"As of December 2026"` / `"حتى ديسمبر 2026"` (106 anchor-only + 17 also edited in Phase 1) |
| **Removed (Phase 1 duplicates)** | **214** | Exact & near-duplicate MCQ/TF pairs |
| **Still unverifiable** | **0** | All 894 surviving items backed by >=2 independent sources (`0` with <2 distinct domains) |

### Exact Disjoint Reconciliation (Sums to 1,108 Original Questions)
- `214` Removed duplicates (Phase 1)
- `592` Kept as-is
- `120` Fixed for language only
- `106` Time-anchored only (`VERIFIED`)
- `50` Corrected for facts only (`WRONG` / `OUTDATED`)
- `17` Fixed for language + time-anchored
- `9` Fixed for language + corrected for facts
- **Total:** `214 + 592 + 120 + 106 + 50 + 17 + 9 = 1,108` (`894` in `questions.verified.json`)

## Final Verified Bucket Distribution (`questions.verified.json`)
| Bucket | Count | Share |
|---|---:|---:|
| `easy_mcq` | 255 | 28.5% |
| `easy_tf` | 128 | 14.3% |
| `medium_mcq` | 231 | 25.8% |
| `medium_tf` | 115 | 12.9% |
| `hard_mcq` | 114 | 12.8% |
| `hard_tf` | 51 | 5.7% |
| **Total** | **894** | **100%** |

> Note: 14 of the 23 items flagged in Phase 1 as "Too easy to guess" remain in `questions.verified.json` awaiting your decision on whether to keep, replace, or drop them, while flagged factual/source issues (`bank-0527`, `bank-0640`, `bank-0650`, `bank-0851`, `bank-0872`, `bank-0902`) were resolved in Phase 2.
