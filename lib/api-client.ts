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

function joinUrl(base: string, path: string) {
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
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

  if (!response.ok) {
    throw new Error(`Backend request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export async function backendRequest<T>(path: string, init?: RequestInit): Promise<T> {
  if (typeof window === "undefined") {
    if (!SERVER_BACKEND_URL || !SERVER_API_KEY) {
      throw new Error("Backend server configuration is incomplete");
    }
    return requestJson<T>(joinUrl(SERVER_BACKEND_URL, path), init);
  }

  return requestJson<T>(`/api/backend?path=${encodeURIComponent(path)}`, init);
}

export async function getBackendOverview(): Promise<BackendOverview> {
  try {
    const health = await backendRequest<BackendHealth>("/health");
    return {
      health,
      metrics: [
        { label: "REST", value: health.status ?? "online", tone: "cyan" },
        { label: "Service", value: health.service ?? "Backend", tone: "neutral" },
        { label: "Version", value: health.version ?? "unknown", tone: "magenta" }
      ],
      raw: health
    };
  } catch (error) {
    return {
      health: { status: "unreachable" },
      metrics: [
        { label: "REST", value: "offline", tone: "magenta" },
        { label: "Service", value: "Backend", tone: "neutral" },
        { label: "Version", value: "unknown", tone: "neutral" }
      ],
      raw: { error: "Backend unavailable" }
    };
  }
}
