import { NextRequest, NextResponse } from "next/server";
import { searchFaq } from "@/lib/faq";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  const items = searchFaq(q);
  return NextResponse.json(
    { data: items, total: items.length },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
