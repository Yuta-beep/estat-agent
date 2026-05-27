import type { TableInspection } from "../../../../core/models/table-inspection.js";
import type { EstatApiClient } from "../client/estat-api-client.js";
import { extractAxes, readLabel } from "./estat-helpers.js";

export async function inspectTable(
  client: EstatApiClient,
  statsDataId: string
): Promise<TableInspection> {
  const metadata = await client.getMetaInfo({
    statsDataId
  });

  const table = metadata.GET_META_INFO.METADATA_INF?.TABLE_INF;

  const inspection: TableInspection = {
    provider: "estat",
    statsDataId,
    tableName: readLabel(table?.TITLE) ?? table?.STATISTICS_NAME ?? statsDataId,
    axes: extractAxes(metadata)
  };

  if (table?.STATISTICS_NAME) {
    inspection.statisticsName = table.STATISTICS_NAME;
  }

  if (table?.SURVEY_DATE) {
    inspection.surveyDate = table.SURVEY_DATE;
  }

  if (table?.OPEN_DATE) {
    inspection.openDate = table.OPEN_DATE;
  }

  return inspection;
}
