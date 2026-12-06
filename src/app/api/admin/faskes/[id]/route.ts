import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  getAdminFaskesById,
  toggleAdminFaskesAktif,
  updateAdminFaskes,
} from "@/lib/admin-faskes";
import { validateFaskesFormInput } from "@/lib/faskes-validation";
import { validateAdminWriteRequest } from "@/lib/request-security";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number.parseInt(raw, 10);
  return Number.isInteger(num) && num > 0 ? num : null;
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
      { error: "ID faskes tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const detail = getAdminFaskesById(id);
  if (!detail) {
    return NextResponse.json(
      { error: "Data faskes tidak ditemukan." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { data: detail },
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

  const secCheck = validateAdminWriteRequest(request);
  if (!secCheck.ok) {
    return NextResponse.json(
      { error: secCheck.error },
      { status: secCheck.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json(
      { error: "ID faskes tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Format data tidak valid." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Data JSON tidak dapat dibaca." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Mode 1: Nonaktifkan / Aktifkan kembali
  if (body.aksi === "nonaktifkan" || body.aksi === "aktifkan") {
    const result = toggleAdminFaskesAktif(id, body.aksi === "aktifkan");
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.statusCode, headers: { "Cache-Control": "no-store" } }
      );
    }

    revalidatePath("/faskes");
    revalidatePath("/pendampingan");
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/faskes");
    revalidatePath(`/admin/faskes/${id}/edit`);

    return NextResponse.json(
      { data: result.data },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Mode 2: Ubah data & 14 perlengkapan faskes
  const validated = validateFaskesFormInput(body);
  if (!validated.ok) {
    return NextResponse.json(
      {
        error: "Beberapa kolom belum diisi dengan benar. Periksa pesan pada tiap kolom.",
        errors: validated.errors,
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = updateAdminFaskes(id, validated.data);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, errors: result.errors },
      { status: result.statusCode, headers: { "Cache-Control": "no-store" } }
    );
  }

  revalidatePath("/faskes");
  revalidatePath("/pendampingan");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/faskes");
  revalidatePath(`/admin/faskes/${id}/edit`);

  return NextResponse.json(
    { data: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
