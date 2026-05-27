import type { DataRequest } from "../../../../core/models/data-request.js";
import type { PartialDataRequest } from "../../../../core/models/partial-data-request.js";
import type { TableCandidate } from "../../../../core/models/table-candidate.js";
import type { EstatApiClient } from "../client/estat-api-client.js";
import { extractTableSummaries, isPopulationRelated, normalizeText, type EstatTableSummary } from "./estat-helpers.js";

function buildPrimarySearchWord(request: PartialDataRequest): string {
  const terms = [request.indicator].filter(Boolean) as string[];

  if (request.geography?.level === "prefecture") {
    terms.push("都道府県");
  }

  if (request.dimensions?.some((dimension) => (dimension.valueText ?? dimension.axisValue)?.includes("65歳以上"))) {
    terms.push("65歳以上");
  } else if (request.indicator?.includes("65歳以上")) {
    terms.push("65歳以上");
  }

  return terms.join(" ");
}

function buildSearchWords(request: PartialDataRequest): string[] {
  const searchWords = [buildPrimarySearchWord(request)];

  if (request.indicator && isPopulationRelated(request.indicator)) {
    if (request.geography?.level === "prefecture") {
      searchWords.push("人口推計 総人口 都道府県");
      searchWords.push("総人口 都道府県");
    } else {
      searchWords.push("人口推計 総人口");
      searchWords.push("総人口");
    }
  }

  if (request.indicator?.includes("65歳以上")) {
    searchWords.push("65歳以上 人口 都道府県");
    searchWords.push("高齢者 人口 都道府県");
  }

  return [...new Set(searchWords)];
}

function scoreTable(request: PartialDataRequest, table: EstatTableSummary): number {
  const indicator = request.indicator ?? "";
  const haystack = normalizeText(`${table.title} ${table.statisticsName ?? ""}`);
  let score = 0;

  for (const token of buildPrimarySearchWord(request).split(/\s+/).filter(Boolean)) {
    const normalized = normalizeText(token);
    if (haystack.includes(normalized)) {
      score += 5;
    }
  }

  if (request.geography?.level === "prefecture" && /都道府県|県別|府県/.test(table.title)) {
    score += 8;
  }

  if (indicator && isPopulationRelated(indicator) && table.title.includes("人口")) {
    score += 8;
  }

  if (indicator && isPopulationRelated(indicator)) {
    if (/人口数|総人口/.test(table.title)) {
      score += 20;
    }

    if (/割合|増減率|指数|比率/.test(table.title)) {
      score -= 25;
    }

    if (/人口推計/.test(table.statisticsName ?? "")) {
      score += 12;
    }

    if (/男女別|年齢|配偶|世帯/.test(table.title) && !request.dimensions?.length) {
      score -= 8;
    }
  }

  if (indicator.includes("65歳以上")) {
    if (/65歳以上|高齢者|年齢/.test(table.title)) {
      score += 25;
    }
  }

  if (request.time?.mode === "range" || request.time?.mode === "year") {
    if (/年次|年度|時系列|推移/.test(table.title)) {
      score += 3;
    }
  }

  if (table.openDate) {
    const opened = Date.parse(table.openDate);
    if (!Number.isNaN(opened)) {
      score += opened / 1_000_000_000_000;
    }
  }

  return score;
}

export async function searchTables(
  client: EstatApiClient,
  request: PartialDataRequest
): Promise<TableCandidate[]> {
  const collected = new Map<string, EstatTableSummary>();

  for (const searchWord of buildSearchWords(request)) {
    const response = await client.getStatsList({
      searchWord,
      limit: 100
    });

    for (const table of extractTableSummaries(response)) {
      collected.set(table.statsDataId, table);
    }
  }

  return [...collected.values()]
    .map((table) => {
      const candidate: TableCandidate = {
        provider: "estat",
        statsDataId: table.statsDataId,
        title: table.title
      };

      if (table.statisticsName) {
        candidate.statisticsName = table.statisticsName;
      }

      if (table.surveyDate) {
        candidate.surveyDate = table.surveyDate;
      }

      if (table.openDate) {
        candidate.openDate = table.openDate;
      }

      candidate.score = scoreTable(request, table);

      return {
        table: candidate,
        score: candidate.score
      };
    })
    .sort((left, right) => right.score - left.score)
    .map((entry) => ({
      ...entry.table,
      score: entry.score
    }));
}
