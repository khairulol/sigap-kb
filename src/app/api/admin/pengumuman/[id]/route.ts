import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteAdminPengumuman,
  getAdminPengumumanById,
  updateAdminPengumuman,
} from "@/lib/pengumuman";
import { validateAdminWriteRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

function safeRevalidate(entries: Array<string | [string, "layout" | "page"]>) {
  for (const entry of entries) {
    try {
      if (Array.isArray(entry)) {
        revalidatePath(entry[0], entry[1]);
      } else {
        revalidatePath(entry);
      }
    } catch {
      // Abaikan bila dipanggil di luar konteks Next.js runtime (mis. tes unit)
    }
  }
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number.parseInt(raw, 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID pengumuman tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const item = getAdminPengumumanById(id);
  if (!item) {
    return NextResponse.json(
      { error: "Pengumuman tidak ditemukan." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { item },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID pengumuman tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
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

  const previous = getAdminPengumumanById(id);
  const result = updateAdminPengumuman(id, body);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, errors: result.errors },
      { status: result.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const paths = [
    "/",
    "/pengumuman",
    `/pengumuman/${result.data.slug}`,
    "/cari",
    "/admin/pengumuman",
  ];
  if (previous && previous.slug !== result.data.slug) {
    paths.push(`/pengumuman/${previous.slug}`);
  }
  safeRevalidate(paths);

  return NextResponse.json(
    { item: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const writeCheck = validateAdminWriteRequest(request, { requireJson: false });
  if (!writeCheck.ok) {
    return NextResponse.json(
      { error: writeCheck.error },
      { status: writeCheck.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID pengumuman tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = deleteAdminPengumuman(id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  safeRevalidate([
    "/admin/pengumuman",
    "/pengumuman",
    ["/pengumuman/[slug]", "page"],
    `/pengumuman/${result.data.slug}`,
    "/",
    "/cari",
  ]);

  return NextResponse.json(
    { item: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
