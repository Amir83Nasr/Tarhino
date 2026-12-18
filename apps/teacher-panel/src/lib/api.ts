import type { HealthCheckResponse } from "@tarhino/shared";

const DEFAULT_API_URL = "http://localhost:4000/api";

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL;
}

export async function fetchApiHealth(): Promise<HealthCheckResponse | null> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/health`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as HealthCheckResponse;
  } catch {
    return null;
  }
}
