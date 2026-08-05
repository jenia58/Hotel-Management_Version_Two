export interface ApiErrorPayload {
  success: false;
  message: string;
  errorsSources?: Array<{
    path: string | number;
    message: string;
  }>;
  stack?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly errorsSources?: Array<{
    path: string | number;
    message: string;
  }>;

  constructor(status: number, message: string, errorsSources?: Array<{ path: string | number; message: string }>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errorsSources = errorsSources;
  }
}

export const normalizeApiError = (payload: unknown, status: number): ApiError => {
  const errPayload = payload as Partial<ApiErrorPayload>;
  const message = errPayload?.message || `HTTP Request failed with status ${status}`;
  return new ApiError(status, message, errPayload?.errorsSources);
};
