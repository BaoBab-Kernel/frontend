import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { query } = await request.json();

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/graph/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "local-test-key01"
      },
      body: JSON.stringify({ query })
    });

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/graph/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "local-test-key01"
      },
      body: JSON.stringify({ query: "MATCH (n) RETURN n LIMIT 5" })
    });

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    );
  }
}
