import { publicEnv } from "../env";
import { normalizeApiError } from "./api-error";

export async function fetchBrowserApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${publicEnv.NEXT_PUBLIC_API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    throw normalizeApiError(payload, response.status);
  }

  return payload as T;
}
