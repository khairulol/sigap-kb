import { NextRequest, NextResponse } from "next/server";
import {
  buildPendampinganCsv,
  getDataDasborPendampingan,
  parseKelompokSasaran,
  parseUrutanPendampingan,
} from "@/lib/pendampingan";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const kelompok = parseKelompokSasaran(searchParams.get("kelompok"));
  const urutan = parseUrutanPendampingan(searchParams.get("urut"));
  const format = searchParams.get("format");

  const data = getDataDasborPendampingan(kelompok, urutan);

  if (format === "csv") {
    const csv = buildPendampinganCsv(data);
    const filename = `pendampingan-${kelompok}-semarang.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
