export type BackendHealth = {
  status?: string;
  service?: string;
  version?: string;
  timestamp?: string;
};

export type BackendMetric = {
  label: string;
  value: string | number;
  tone?: "cyan" | "magenta" | "neutral";
};

export type BackendOverview = {
  health: BackendHealth;
  metrics: BackendMetric[];
  raw?: unknown;
};

const SERVER_BACKEND_URL = process.env.PROPYLEE_BACKEND_URL;
const SERVER_API_KEY = process.env.PROPYLEE_API_KEY;

class BackendConfigurationError extends Error {}

function joinUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

async function requestBackendResponse(url: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  headers.set("content-type", "application/json");
  if (typeof window === "undefined" && SERVER_API_KEY) {
    headers.set("x-api-key", SERVER_API_KEY);
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store"
  });
  return response;
}

async function backendResponse(path: string, init?: RequestInit): Promise<Response> {
  if (typeof window === "undefined") {
    if (!SERVER_BACKEND_URL || !SERVER_API_KEY) {
      throw new BackendConfigurationError("Backend server configuration is incomplete");
    }
    return requestBackendResponse(joinUrl(SERVER_BACKEND_URL, path), init);
  }

  return requestBackendResponse(`/api/backend?path=${encodeURIComponent(path)}`, init);
}

export async function backendRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await backendResponse(path, init);

  if (!response.ok) {
    throw new Error(`Backend request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function getBackendOverview(): Promise<BackendOverview> {
  try {
    const response = await backendResponse("/tenants");
    if (response.status !== 200) {
      await response.body?.cancel();
      let status: string;
      if (response.status === 401 || response.status === 403) {
        status = `Authorization problem (HTTP ${response.status})`;
      } else if (response.status === 404) {
        status = "Endpoint unavailable (HTTP 404)";
      } else {
        status = `Backend responded with HTTP ${response.status}`;
      }

      return {
        health: { status },
        metrics: [
          { label: "REST", value: status, tone: "magenta" },
          { label: "Service", value: "Backend", tone: "neutral" },
          { label: "Version", value: "not reported", tone: "neutral" }
        ],
        raw: { endpoint: "/tenants", httpStatus: response.status }
      };
    }

    await response.body?.cancel();
    return {
      health: { status: "online" },
      metrics: [
        { label: "REST", value: "online", tone: "cyan" },
        { label: "Service", value: "Backend", tone: "neutral" },
        { label: "Version", value: "not reported", tone: "neutral" }
      ],
      raw: { endpoint: "/tenants", httpStatus: response.status }
    };
  } catch (error) {
    const status = error instanceof TypeError
      ? "Service inaccessible"
      : error instanceof BackendConfigurationError
        ? "Backend configuration incomplete"
        : "Backend check failed";

    return {
      health: { status },
      metrics: [
        { label: "REST", value: status, tone: "magenta" },
        { label: "Service", value: "Backend", tone: "neutral" },
        { label: "Version", value: "not reported", tone: "neutral" }
      ],
      raw: { endpoint: "/tenants", error: status }
    };
  }
}
