export interface HttpClientOptions {
  headers?: Record<string, string>;
}

export class HttpClient {
  constructor(private readonly options: HttpClientOptions = {}) {}

  async getJson<T>(url: URL): Promise<T> {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        accept: "application/json",
        ...this.options.headers
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText} for ${url.toString()}`);
    }

    return response.json() as Promise<T>;
  }
}
