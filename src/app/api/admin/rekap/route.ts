import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  buildFaskesExportCsv,
  buildPpidExportCsv,
  getAdminFaskesForExport,
  getAdminPpidForRekap,
} from "@/lib/admin-rekap";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sp = request.nextUrl.searchParams;
  const jenis = sp.get("jenis");

  if (jenis === "ppid") {
    const items = getAdminPpidForRekap();
    const csv = buildPpidExportCsv(items);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rekap-permohonan-ppid.csv"',
        "Cache-Control": "no-store",
      },
    });
  }

  if (jenis === "faskes") {
    const onlyAktif = sp.get("status") !== "semua";
    const items = getAdminFaskesForExport(onlyAktif);
    const csv = buildFaskesExportCsv(items, onlyAktif);
    const filename = onlyAktif
      ? "daftar-faskes-kb-aktif.csv"
      : "daftar-faskes-kb-semua.csv";

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    { error: 'Parameter jenis ekspor tidak valid. Gunakan "ppid" atau "faskes".' },
    { status: 400, headers: { "Cache-Control": "no-store" } }
  );
}
