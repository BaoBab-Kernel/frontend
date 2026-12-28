import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isAllowedEmail } from "@/lib/access";

const BACKEND_URL = process.env.PROPYLEE_BACKEND_URL;
const API_KEY = process.env.PROPYLEE_API_KEY;

const allowedMethods: Record<string, string[]> = {
  "/health": ["GET", "HEAD"],
  "/tenants": ["GET"],
  "/graph/query": ["POST"]
};

function getTargetUrl(request: Request): URL | null {
  if (!BACKEND_URL) return null;

  const base = new URL(BACKEND_URL);
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
    throw new Error("Invalid backend URL configuration");
  }

  const requestUrl = new URL(request.url);
  const path = requestUrl.searchParams.get("path");
  const methods = path && Object.hasOwn(allowedMethods, path) ? allowedMethods[path] : undefined;
  if (!path || !methods?.includes(request.method)) {
    throw new TypeError("Unsupported backend endpoint");
  }

  const target = new URL(path, `${base.origin}/`);

  requestUrl.searchParams.forEach((value, key) => {
    if (key !== "path") {
      target.searchParams.append(key, value);
    }
  });

  return target;
}

async function proxy(request: Request) {
  const session = await getServerSession(authOptions);
  if (!isAllowedEmail(session?.user?.email)) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  if (!API_KEY) {
    return NextResponse.json({ error: "Backend proxy is not configured" }, { status: 503 });
  }

  try {
    const target = getTargetUrl(request);
    if (!target) {
      return NextResponse.json({ error: "Backend proxy is not configured" }, { status: 503 });
    }

    const response = await fetch(target, {
      method: request.method,
      headers: {
        "content-type": request.headers.get("content-type") ?? "application/json",
        "x-api-key": API_KEY
      },
      body: ["GET", "HEAD"].includes(request.method)
        ? undefined
        : await request.text(),
      cache: "no-store"
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: response.status >= 500 ? "Backend unavailable" : "Backend rejected the request" },
        { status: response.status }
      );
    }

    const text = await response.text();

    return new NextResponse(text, {
      status: response.status,
      headers: {
        "content-type": response.headers.get("content-type") ?? "application/json"
      }
    });
  } catch (error) {
    if (error instanceof TypeError && error.message === "Unsupported backend endpoint") {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error("Backend proxy request failed");
    return NextResponse.json(
      { error: "Backend proxy failed" },
      { status: 502 }
    );
  }
}

export { proxy as GET, proxy as HEAD, proxy as POST };
