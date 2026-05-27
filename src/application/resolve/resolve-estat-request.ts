import type { DataRequest } from "../../core/models/data-request.js";
import type { PartialDataRequest } from "../../core/models/partial-data-request.js";
import type { ResolutionResult } from "../../core/models/resolution-result.js";
import type { EstatApiClient } from "../../infrastructure/providers/estat/client/estat-api-client.js";
import { planEstatRequest } from "../plan/plan-estat-request.js";
import { inspectTable } from "../../infrastructure/providers/estat/services/inspect-table.js";
import { searchTables } from "../../infrastructure/providers/estat/services/search-tables.js";

export async function resolveEstatRequest(
  client: EstatApiClient,
  request: PartialDataRequest
): Promise<ResolutionResult> {
  const missing = detectMissingTopLevelFields(request);
  if (missing.length > 0) {
    const candidates = request.indicator ? await searchTables(client, request) : [];
    return {
      status: "needs_clarification",
      unresolved: missing,
      warnings: [],
      candidateTables: candidates.slice(0, 5),
      suggestedQuestions: buildQuestionsFromMissing(missing)
    };
  }

  const candidates = request.statsDataId
    ? []
    : await searchTables(client, request);

  if (!request.statsDataId && candidates.length === 0) {
    return {
      status: "needs_clarification",
      unresolved: ["statsDataId"],
      warnings: ["No matching e-Stat tables were found for the current request."],
      candidateTables: [],
      suggestedQuestions: ["指標名や統計の対象をもう少し具体的に指定してください。"]
    };
  }

  if (!request.statsDataId && hasAmbiguousTopCandidates(candidates)) {
    const inspections = await Promise.all(candidates.slice(0, 3).map((candidate) => inspectTable(client, candidate.statsDataId)));
    return {
      status: "ambiguous",
      warnings: ["Multiple plausible tables matched the request."],
      candidateTables: candidates.slice(0, 5),
      inspections,
      suggestedQuestions: [
        "どの統計表を使うか確認したいです。対象の統計種別や欲しい単位を指定できますか。",
        "年次か年度か、または総数か構成比かを指定できますか。"
      ]
    };
  }

  const plan = await planEstatRequest(client, request as DataRequest);
  const inspection = await inspectTable(client, plan.statsDataId);

  if (plan.unresolved.length > 0) {
    return {
      status: "needs_clarification",
      unresolved: plan.unresolved,
      warnings: plan.warnings,
      candidateTables: request.statsDataId ? [] : candidates.slice(0, 5),
      suggestedQuestions: buildQuestionsFromMissing(plan.unresolved)
    };
  }

  return {
    status: "resolved",
    plan,
    inspection,
    warnings: plan.warnings,
    candidateTables: request.statsDataId ? [] : candidates.slice(0, 5)
  };
}

function detectMissingTopLevelFields(request: PartialDataRequest): string[] {
  const missing: string[] = [];

  if (!request.indicator && !request.statsDataId) {
    missing.push("indicator");
  }

  if (!request.geography?.level && !request.geography?.names?.length && !request.geography?.codes?.length) {
    missing.push("geography");
  }

  if (!request.format) {
    missing.push("format");
  }

  return missing;
}

function buildQuestionsFromMissing(missing: string[]): string[] {
  const questions: string[] = [];

  for (const item of missing) {
    if (item.startsWith("indicator")) {
      questions.push("何の統計値を取得したいですか。")
    } else if (item.startsWith("geography")) {
      questions.push("地域は全国、都道府県、市区町村のどれですか。必要なら地域名も指定してください。");
    } else if (item.startsWith("time")) {
      questions.push("対象期間は何年から何年までですか。年次か年度かも指定できますか。");
    } else if (item.startsWith("dimensions")) {
      questions.push("必要な分類条件を指定してください。例: 性別、年齢階級、産業分類。");
    } else if (item.startsWith("format")) {
      questions.push("出力形式は JSON と CSV のどちらですか。");
    } else {
      questions.push(`${item} を確認してください。`);
    }
  }

  return [...new Set(questions)];
}

function hasAmbiguousTopCandidates(candidates: Array<{ score?: number }>): boolean {
  if (candidates.length < 2) {
    return false;
  }

  const first = candidates[0]?.score ?? 0;
  const second = candidates[1]?.score ?? 0;
  return Math.abs(first - second) <= 8;
}
