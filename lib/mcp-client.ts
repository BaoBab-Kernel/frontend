export type McpTool = {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
};

export type McpCallResult = {
  content?: unknown;
  result?: unknown;
  error?: unknown;
};

async function mcpHttpRequest<T>(body: Record<string, unknown>): Promise<T> {
  const response = await fetch("/api/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json"
    },
    body: JSON.stringify(body),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`MCP request failed: ${response.status} ${response.statusText}`);
  }

  const payload = await response.json() as T & { error?: unknown };
  if (payload && typeof payload === "object" && "error" in payload && payload.error) {
    const error = payload.error;
    throw new Error(typeof error === "string" ? error : "MCP request failed");
  }
  return payload;
}

export async function initializeMcp(): Promise<unknown> {
  return mcpHttpRequest({ method: "initialize" });
}

export async function listMcpTools(): Promise<McpTool[]> {
  const response = await mcpHttpRequest<{
    tools?: McpTool[];
    result?: { tools?: McpTool[] };
  }>({ method: "tools/list" });
  return response.result?.tools ?? response.tools ?? [];
}

export async function callMcpTool(name: string, input: Record<string, unknown>): Promise<McpCallResult> {
  return mcpHttpRequest<McpCallResult>({
    method: "tools/call",
    params: {
      name,
      arguments: input
    }
  });
}
