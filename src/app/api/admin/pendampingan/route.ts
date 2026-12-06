import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { listAdminPendampingan, updateAdminPendampingan } from "@/lib/admin-data";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const items = listAdminPendampingan();
  return NextResponse.json(
    { data: items },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { id?: unknown; sasaran?: unknown; didampingi?: unknown };
  try {
    body = (await request.json()) as {
      id?: unknown;
      sasaran?: unknown;
      didampingi?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const id = Number(body.id);
  const sasaran = Number(body.sasaran);
  const didampingi = Number(body.didampingi);

  const result = updateAdminPendampingan(id, sasaran, didampingi);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.statusCode, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { data: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
