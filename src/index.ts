export type { DataRequest } from "./core/models/data-request.js";
export type { FetchPlan } from "./core/models/fetch-plan.js";
export type { FetchResult, NormalizedRecord } from "./core/models/fetch-result.js";
export type { PartialDataRequest, RequestDimensionConstraint } from "./core/models/partial-data-request.js";
export type { ResolutionResult } from "./core/models/resolution-result.js";
export type { TableCandidate } from "./core/models/table-candidate.js";
export type { TableInspection, TableAxis, TableAxisValue } from "./core/models/table-inspection.js";
export { EstatApiClient } from "./infrastructure/providers/estat/client/estat-api-client.js";
export { EstatProvider } from "./infrastructure/providers/estat/provider.js";
export { createFetchPlan } from "./application/plan/create-fetch-plan.js";
export { planEstatRequest } from "./application/plan/plan-estat-request.js";
export { resolveEstatRequest } from "./application/resolve/resolve-estat-request.js";
export { executeFetchPlan } from "./application/execute/execute-fetch-plan.js";
export { validateFetchResult } from "./application/validate/validate-fetch-result.js";
export { toCsv } from "./adapters/export/csv-exporter.js";
export { toJson } from "./adapters/export/json-exporter.js";
export { intentToDataRequest } from "./adapters/llm/intent-to-data-request.js";

import type { DataRequest } from "./core/models/data-request.js";
import type { FetchPlan } from "./core/models/fetch-plan.js";
import type { FetchResult } from "./core/models/fetch-result.js";
import type { PartialDataRequest } from "./core/models/partial-data-request.js";
import type { ResolutionResult } from "./core/models/resolution-result.js";
import type { TableCandidate } from "./core/models/table-candidate.js";
import type { TableInspection } from "./core/models/table-inspection.js";
import { EstatProvider } from "./infrastructure/providers/estat/provider.js";

export interface StatfetchOptions {
  providers: {
    estat: {
      appId: string;
      baseUrl?: string;
    };
  };
}

export class StatfetchClient {
  readonly providers: {
    estat: EstatProvider;
  };

  constructor(options: StatfetchOptions) {
    this.providers = {
      estat: new EstatProvider(options.providers.estat)
    };
  }

  async searchTables(request: PartialDataRequest): Promise<TableCandidate[]> {
    return this.providers.estat.searchTables(request);
  }

  async inspectTable(statsDataId: string): Promise<TableInspection> {
    return this.providers.estat.inspectTable(statsDataId);
  }

  async resolveRequest(request: PartialDataRequest): Promise<ResolutionResult> {
    return this.providers.estat.resolveRequest(request);
  }

  async plan(request: DataRequest): Promise<FetchPlan> {
    return this.providers.estat.plan(request);
  }

  async execute(plan: FetchPlan): Promise<FetchResult> {
    return this.providers.estat.execute(plan);
  }

  async fetchStructured(request: DataRequest): Promise<FetchResult> {
    const plan = await this.plan(request);
    return this.execute(plan);
  }
}

export function createStatfetch(options: StatfetchOptions): StatfetchClient {
  return new StatfetchClient(options);
}
