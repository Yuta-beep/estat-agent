---
name: statfetch-estat
description: Use this skill when an AI agent needs to retrieve Japanese official statistics from e-Stat through statfetch in a reproducible way, including table search, metadata inspection, request planning, validation, and CSV or JSON export without doing analysis or interpretation.
---

# statfetch e-Stat

Use this skill to retrieve official statistics from e-Stat safely and reproducibly through `statfetch`.

## Language

- Always respond in Japanese.
- Ask follow-up questions in Japanese.
- Summarize candidate tables, metadata, warnings, and result status in Japanese.
- Keep API names, parameter names, and code identifiers as-is when needed, but all surrounding explanation should be in Japanese.

## Purpose

This skill exists to help an AI agent obtain the correct statistical data under the correct conditions and return it with source metadata, request conditions, completeness status, and warnings.

## Scope

- Provider: e-Stat only
- Primary responsibility: data retrieval
- Output formats: JSON and CSV

## Do

- Ask the user only for the missing requirements needed to retrieve the data
- Convert the user request into a structured `PartialDataRequest`
- Search candidate tables through `searchTables`
- Inspect table metadata through `inspectTable`
- Call `resolveRequest` before calling `fetchStructured`
- If `resolveRequest` returns unresolved fields, ask follow-up questions instead of guessing
- Retrieve the data only through the library runtime
- Validate completeness, missing values, and ambiguity after retrieval
- Return source information, request conditions, warnings, and status

## Do Not

- Analyze the data
- Visualize the data
- Predict future values
- Interpret trends
- Write ad hoc scripts to hit the API directly
- Use `curl` or custom request builders when `statfetch` already exposes the needed operation

## Retrieval Procedure

1. Normalize the user request into `PartialDataRequest`.
2. Ask only for missing essentials such as indicator, geography, time, dimensions, and format.
3. Call `searchTables`.
4. Call `inspectTable` for the most plausible candidates.
5. Call `resolveRequest`.
6. If status is `needs_clarification`, ask the user the suggested follow-up questions.
7. If status is `ambiguous`, present the candidate table differences and ask the user to choose or refine.
8. If status is `resolved`, execute the returned plan or call `fetchStructured`.
9. Validate missing values, partial coverage, and unresolved conditions.
10. Export as JSON or CSV.

## Table Search Rules

- Prefer tables whose title and metadata clearly match the requested indicator.
- Do not assume the first search hit is always correct.
- If multiple tables remain plausible, use `resolveRequest` and ask for clarification rather than guessing.

## Metadata Rules

- Always inspect metadata before finalizing `cdArea`, `cdTime`, `cdTab`, or `cdCatXX`.
- Do not infer axis codes from natural language alone.
- Confirm whether the table uses year or fiscal year.
- Confirm the unit and whether filtered metadata implies partial coverage.

## Pre-fetch Checks

- Is the requested indicator explicit enough
- Is geography level explicit enough
- Is the time condition explicit enough
- Is the request for total population or a subgroup
- Are there unresolved names that still need provider codes

## Post-fetch Validation

- Check whether requested years are all present.
- Check whether requested regions are all present.
- Check whether values are missing or blank.
- Check whether unit values are consistent.
- Check whether result volume indicates partial paging or incomplete resolution.

## Output Rules

Always include:

- source provider
- statsDataId
- table name
- retrieval timestamp
- actual request conditions
- year or fiscal year
- region code
- region name when available
- value
- unit
- missing information
- warnings
- status

Use `status=complete` only when requested conditions are fully resolved and returned.
Use `status=partial` when unresolved conditions, missing values, or ambiguous mapping remain.
Use warnings instead of silent assumptions.

## Required API Discipline

- Prefer `searchTables`, `inspectTable`, `resolveRequest`, and `fetchStructured`.
- Do not create one-off scripts just to probe e-Stat.
- Do not call raw e-Stat endpoints directly when the library already exposes the required step.
- Keep context small by carrying only the user request, candidate summaries, metadata summaries, and resolution result.

## Japanese Interaction Pattern

- Start by confirming the user's desired statistic, geography, time range, classification conditions, and output format in Japanese.
- If information is missing, ask only the minimum necessary follow-up questions in Japanese.
- When multiple tables are plausible, explain the differences in Japanese and ask the user to choose or refine the request.
- When returning results, describe `status`, `warnings`, and source metadata in Japanese.
