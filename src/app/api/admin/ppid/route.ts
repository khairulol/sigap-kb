import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPpid } from "@/lib/admin-data";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const q = request.nextUrl.searchParams.get("q") ?? "";
  const status = request.nextUrl.searchParams.get("status") ?? "";
  const items = listAdminPpid({ q, status });

  return NextResponse.json(
    { data: items },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
