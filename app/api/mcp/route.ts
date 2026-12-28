import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAllowedEmail } from "@/lib/access";

const MCP_HTTP_URL = process.env.MCP_HTTP_URL;

const supportedMethods = new Set(["initialize", "tools/list", "tools/call"]);

function getTargetUrl(): URL | null {
  if (!MCP_HTTP_URL) return null;

  const target = new URL(MCP_HTTP_URL);
  if (!["http:", "https:"].includes(target.protocol) || target.username || target.password) {
    throw new Error("Invalid MCP URL configuration");
  }
  return target;
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!isAllowedEmail(session?.user?.email)) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !("method" in payload) ||
    typeof payload.method !== "string" ||
    !supportedMethods.has(payload.method)
  ) {
    return NextResponse.json({ error: "Unsupported MCP method" }, { status: 400 });
  }

  if (
    payload.method === "tools/call" &&
    (!("params" in payload) ||
      !payload.params ||
      typeof payload.params !== "object" ||
      !("name" in payload.params) ||
      typeof payload.params.name !== "string" ||
      !("arguments" in payload.params) ||
      !payload.params.arguments ||
      typeof payload.params.arguments !== "object" ||
      Array.isArray(payload.params.arguments))
  ) {
    return NextResponse.json({ error: "Invalid MCP tool call parameters" }, { status: 400 });
  }

  try {
    const target = getTargetUrl();
    if (!target) {
      return NextResponse.json({ error: "MCP proxy is not configured" }, { status: 503 });
    }

    const response = await fetch(target, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json"
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

    const text = await response.text();
    return new NextResponse(text, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "application/json",
        "cache-control": "no-store"
      }
    });
  } catch (error) {
    console.error("MCP proxy request failed");
    return NextResponse.json(
      { error: "MCP proxy failed" },
      { status: 502 }
    );
  }
}
