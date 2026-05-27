import { ProviderError } from "../../../../core/errors/statfetch-error.js";
import { HttpClient } from "../../shared/http-client.js";
import { ESTAT_BASE_URL, ESTAT_ENDPOINTS } from "./endpoints.js";
import { getMetaInfoResponseSchema, type GetMetaInfoResponse } from "../schemas/get-meta-info.js";
import { getStatsDataResponseSchema, type GetStatsDataResponse } from "../schemas/get-stats-data.js";
import { getStatsListResponseSchema, type GetStatsListResponse } from "../schemas/get-stats-list.js";

export interface EstatApiClientOptions {
  appId: string;
  baseUrl?: string;
  httpClient?: HttpClient;
}

export class EstatApiClient {
  private readonly httpClient: HttpClient;
  private readonly baseUrl: string;

  constructor(private readonly options: EstatApiClientOptions) {
    this.httpClient = options.httpClient ?? new HttpClient();
    this.baseUrl = options.baseUrl ?? ESTAT_BASE_URL;
  }

  async getStatsList(params: Record<string, string | string[] | number | boolean | undefined>): Promise<GetStatsListResponse> {
    const data = await this.request(ESTAT_ENDPOINTS.getStatsList, params);
    return getStatsListResponseSchema.parse(data);
  }

  async getMetaInfo(params: Record<string, string | string[] | number | boolean | undefined>): Promise<GetMetaInfoResponse> {
    const data = await this.request(ESTAT_ENDPOINTS.getMetaInfo, params);
    return getMetaInfoResponseSchema.parse(data);
  }

  async getStatsData(params: Record<string, string | string[] | number | boolean | undefined>): Promise<GetStatsDataResponse> {
    const data = await this.request(ESTAT_ENDPOINTS.getStatsData, params);
    return getStatsDataResponseSchema.parse(data);
  }

  private async request(
    endpoint: string,
    params: Record<string, string | string[] | number | boolean | undefined>
  ): Promise<unknown> {
    if (!this.options.appId) {
      throw new ProviderError("e-Stat appId is required.");
    }

    const url = new URL(`${this.baseUrl}/${endpoint}`);
    url.searchParams.set("appId", this.options.appId);
    url.searchParams.set("lang", "J");

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) {
        continue;
      }

      if (Array.isArray(value)) {
        url.searchParams.set(key, value.join(","));
        continue;
      }

      url.searchParams.set(key, String(value));
    }

    return this.httpClient.getJson(url);
  }
}
