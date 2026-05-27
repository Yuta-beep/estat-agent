# Schema Acquisition

## Purpose

This document defines how `statfetch` acquires and validates provider schemas.

For e-Stat, schemas are not generated mechanically from an OpenAPI document. They are maintained manually from the official API specification plus representative real responses.

## Scope

MVP target endpoints:

- `getStatsList`
- `getMetaInfo`
- `getStatsData`

## Process

1. Read the official API specification and identify request and response blocks.
2. List conditional response branches.
3. Collect representative JSON fixtures for each branch.
4. Define one root schema per endpoint.
5. Extract shared blocks into `common.ts`.
6. Validate fixtures against schemas.
7. Adjust optionality only when a real response requires it.
8. Update fixtures and tests whenever schemas change.

## Required e-Stat Cases

### `getStatsList`

- normal search with multiple results
- zero-result search
- paged search with `startPosition` and `limit`

### `getMetaInfo`

- table with `tab`, `time`, `area`, `cat01`
- table with nested `parentCode`
- table with `unit`

### `getStatsData`

- normal data retrieval with `metaGetFlg=Y`
- data retrieval with `metaGetFlg=N`
- count-only retrieval with `cntGetFlg=Y`
- zero-result retrieval
- paged retrieval with `NEXT_KEY`
- filtered retrieval using `cdArea`, `cdTime`, and at least one `cdCatXX`

## Rules

- Domain schemas and provider raw schemas must stay separate.
- Schemas should be strict where planning and execution depend on them.
- Supplementary fields may be optional.
- Unknown provider details may remain in raw payloads until needed.
