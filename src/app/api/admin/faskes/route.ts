import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { createAdminFaskes, listAdminFaskes } from "@/lib/admin-faskes";
import { validateFaskesFormInput } from "@/lib/faskes-validation";
import { validateAdminWriteRequest } from "@/lib/request-security";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sp = request.nextUrl.searchParams;
  const items = listAdminFaskes({
    q: sp.get("q") ?? "",
    kecamatan: sp.get("kecamatan") ?? "",
    jenis: sp.get("jenis") ?? "",
    status: sp.get("status") ?? "",
  });

  return NextResponse.json(
    { data: items },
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

  const secCheck = validateAdminWriteRequest(request);
  if (!secCheck.ok) {
    return NextResponse.json(
      { error: secCheck.error },
      { status: secCheck.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Format data faskes tidak valid." },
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

  const result = createAdminFaskes(validated.data);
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

  return NextResponse.json(
    { data: result.data },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
