import { NextRequest, NextResponse } from "next/server";
import { runGlobalSearch } from "@/lib/search";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const results = runGlobalSearch(q);
  return NextResponse.json(results, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
