import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  buildKesenjanganCsv,
  getDataKesenjangan,
  parseFilterLayananKesenjangan,
  parseUrutanKesenjangan,
} from "@/lib/kesenjangan";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sp = request.nextUrl.searchParams;
  const urut = parseUrutanKesenjangan(sp.get("urut"));
  const layanan = parseFilterLayananKesenjangan(sp.get("layanan"));
  const format = sp.get("format");

  const data = getDataKesenjangan(urut, layanan);

  if (format === "csv") {
    const csv = buildKesenjanganCsv(data);
    const filename =
      layanan === "semua"
        ? "analisis-kesenjangan-semarang.csv"
        : `analisis-kesenjangan-belum-tercatat-${layanan}.csv`;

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
    { data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
