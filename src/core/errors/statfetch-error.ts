export class StatfetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StatfetchError";
  }
}

export class PlanningError extends StatfetchError {
  constructor(message: string) {
    super(message);
    this.name = "PlanningError";
  }
}

export class ProviderError extends StatfetchError {
  constructor(message: string) {
    super(message);
    this.name = "ProviderError";
  }
}
