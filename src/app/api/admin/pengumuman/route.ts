import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  createAdminPengumuman,
  getAdminPengumumanList,
} from "@/lib/pengumuman";
import {
  parseFilterKategoriPengumuman,
  parseFilterStatusPengumuman,
} from "@/lib/pengumuman-validation";
import { validateAdminWriteRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

function safeRevalidate(paths: string[]) {
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Abaikan bila dipanggil di luar konteks Next.js runtime (mis. tes unit)
    }
  }
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sp = request.nextUrl.searchParams;
  const status = parseFilterStatusPengumuman(sp.get("status") ?? undefined);
  const kategori = parseFilterKategoriPengumuman(sp.get("kategori") ?? undefined);
  const q = (sp.get("q") ?? "").trim().slice(0, 100);

  const items = getAdminPengumumanList({ status, kategori, q });
  return NextResponse.json(
    { items },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const writeCheck = validateAdminWriteRequest(request);
  if (!writeCheck.ok) {
    return NextResponse.json(
      { error: writeCheck.error },
      { status: writeCheck.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format JSON permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = createAdminPengumuman(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, errors: result.errors },
      { status: result.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  safeRevalidate([
    "/",
    "/pengumuman",
    `/pengumuman/${result.data.slug}`,
    "/cari",
    "/admin/pengumuman",
  ]);

  return NextResponse.json(
    { item: result.data },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
