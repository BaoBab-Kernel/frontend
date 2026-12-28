import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const callbackUrl = new URL(url.searchParams.get("callbackUrl") ?? "/dashboard", url.origin);
  if (callbackUrl.origin !== url.origin) {
    return NextResponse.redirect(new URL("/dashboard", url.origin));
  }

  return NextResponse.redirect(
    new URL(`${callbackUrl.pathname}${callbackUrl.search}${callbackUrl.hash}`, url.origin)
  );
}
