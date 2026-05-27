# Update Runbook

## Purpose

This runbook defines how to refresh e-Stat-specific knowledge without redesigning the library.

## Update Targets

- preferred `statsDataId` candidates
- provider fixtures
- known warnings and edge cases
- table selection heuristics

## Recommended Flow

1. Re-run representative `getStatsList` searches.
2. Confirm that preferred tables still appear and remain relevant.
3. Re-fetch metadata for representative `statsDataId` values.
4. Refresh fixtures for `getStatsList`, `getMetaInfo`, and `getStatsData`.
5. Run schema validation and normalization checks.
6. Update catalog heuristics if ranking or table coverage changed.

## Escalation Conditions

Update schemas if:

- a previously required field disappears
- a planning-critical field changes location or meaning
- response branching changes in a way current parsers cannot represent

Update only fixtures or catalog if:

- new tables are added
- preferred tables change
- new codes are introduced within the same structural response shape
