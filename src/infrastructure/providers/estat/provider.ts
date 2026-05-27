import type { DataRequest } from "../../../core/models/data-request.js";
import type { FetchPlan } from "../../../core/models/fetch-plan.js";
import type { FetchResult } from "../../../core/models/fetch-result.js";
import type { PartialDataRequest } from "../../../core/models/partial-data-request.js";
import type { ResolutionResult } from "../../../core/models/resolution-result.js";
import type { TableCandidate } from "../../../core/models/table-candidate.js";
import type { TableInspection } from "../../../core/models/table-inspection.js";
import { executeFetchPlan } from "../../../application/execute/execute-fetch-plan.js";
import { planEstatRequest } from "../../../application/plan/plan-estat-request.js";
import { resolveEstatRequest } from "../../../application/resolve/resolve-estat-request.js";
import { validateFetchResult } from "../../../application/validate/validate-fetch-result.js";
import { EstatApiClient, type EstatApiClientOptions } from "./client/estat-api-client.js";
import { inspectTable } from "./services/inspect-table.js";
import { searchTables } from "./services/search-tables.js";

export class EstatProvider {
  readonly client: EstatApiClient;

  constructor(options: EstatApiClientOptions) {
    this.client = new EstatApiClient(options);
  }

  async searchTables(request: PartialDataRequest): Promise<TableCandidate[]> {
    return searchTables(this.client, {
      ...request,
      provider: "estat"
    });
  }

  async inspectTable(statsDataId: string): Promise<TableInspection> {
    return inspectTable(this.client, statsDataId);
  }

  async resolveRequest(request: PartialDataRequest): Promise<ResolutionResult> {
    return resolveEstatRequest(this.client, {
      ...request,
      provider: "estat"
    });
  }

  async plan(request: DataRequest): Promise<FetchPlan> {
    return planEstatRequest(this.client, {
      ...request,
      provider: "estat"
    });
  }

  async execute(plan: FetchPlan): Promise<FetchResult> {
    return validateFetchResult(await executeFetchPlan(this.client, plan));
  }
}
