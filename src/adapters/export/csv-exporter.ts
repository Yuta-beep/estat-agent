import type { FetchResult } from "../../core/models/fetch-result.js";

const CSV_HEADERS = [
  "sourceProvider",
  "statsDataId",
  "tableName",
  "retrievedAt",
  "year",
  "regionCode",
  "regionName",
  "value",
  "unit",
  "missing",
  "status",
  "warnings"
] as const;

function escapeCsv(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, "\"\"")}"`;
}

export function toCsv(result: FetchResult): string {
  const lines = [CSV_HEADERS.join(",")];

  for (const record of result.records) {
    const row = [
      record.sourceProvider,
      record.statsDataId,
      record.tableName,
      record.retrievedAt,
      record.year ?? "",
      record.regionCode ?? "",
      record.regionName ?? "",
      record.value ?? "",
      record.unit ?? "",
      record.missing,
      record.status,
      record.warnings.join("; ")
    ];

    lines.push(row.map(escapeCsv).join(","));
  }

  return lines.join("\n");
}
