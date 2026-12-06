export type BentukPenanda = "lingkaran" | "kotak" | "belah_ketupat" | "segitiga" | "plus";

export interface JenisFaskesVisual {
  rawValue: string;
  displayLabel: string;
  bentuk: BentukPenanda;
  bentukLabel: string;
  fill: string;
  stroke: string;
}

export const JENIS_FASKES_VISUALS: JenisFaskesVisual[] = [
  {
    rawValue: "Puskesmas",
    displayLabel: "Puskesmas",
    bentuk: "lingkaran",
    bentukLabel: "Lingkaran",
    fill: "#0f766e", // teal-700
    stroke: "#ffffff",
  },
  {
    rawValue: "RS Umum",
    displayLabel: "RS Umum",
    bentuk: "kotak",
    bentukLabel: "Kotak",
    fill: "#1d4ed8", // blue-700
    stroke: "#ffffff",
  },
  {
    rawValue: "RS Khusus",
    displayLabel: "RS Khusus",
    bentuk: "belah_ketupat",
    bentukLabel: "Belah ketupat",
    fill: "#6d28d9", // violet-700
    stroke: "#ffffff",
  },
  {
    rawValue: "Klinik Pratama",
    displayLabel: "Klinik Pratama",
    bentuk: "segitiga",
    bentukLabel: "Segitiga",
    fill: "#b45309", // amber-700
    stroke: "#ffffff",
  },
  {
    rawValue: "Praktik Mandiri Bidan (Setara Faskes)",
    displayLabel: "Bidan Mandiri",
    bentuk: "plus",
    bentukLabel: "Tanda plus",
    fill: "#be123c", // rose-700
    stroke: "#ffffff",
  },
];

export function getJenisVisual(rawJenis: string): JenisFaskesVisual {
  return (
    JENIS_FASKES_VISUALS.find((item) => item.rawValue === rawJenis) ?? {
      rawValue: rawJenis,
      displayLabel: rawJenis,
      bentuk: "lingkaran",
      bentukLabel: "Lingkaran",
      fill: "#0f766e",
      stroke: "#ffffff",
    }
  );
}

export function getDisplayJenisLabel(rawJenis: string): string {
  return getJenisVisual(rawJenis).displayLabel;
}

export function buildMarkerSvgString(
  jenis: string,
  isSelected: boolean
): string {
  const v = getJenisVisual(jenis);
  const size = isSelected ? 34 : 26;
  const ring = isSelected
    ? `<circle cx="16" cy="16" r="15" fill="none" stroke="#f59e0b" stroke-width="2.5" />`
    : "";

  let shapeSvg = "";
  switch (v.bentuk) {
    case "lingkaran":
      shapeSvg = `<circle cx="16" cy="16" r="9.5" fill="${v.fill}" stroke="${v.stroke}" stroke-width="2.2" />`;
      break;
    case "kotak":
      shapeSvg = `<rect x="7" y="7" width="18" height="18" rx="2.5" fill="${v.fill}" stroke="${v.stroke}" stroke-width="2.2" />`;
      break;
    case "belah_ketupat":
      shapeSvg = `<polygon points="16,4.5 27.5,16 16,27.5 4.5,16" fill="${v.fill}" stroke="${v.stroke}" stroke-width="2.2" />`;
      break;
    case "segitiga":
      shapeSvg = `<polygon points="16,5 27.5,25.5 4.5,25.5" fill="${v.fill}" stroke="${v.stroke}" stroke-width="2.2" stroke-linejoin="round" />`;
      break;
    case "plus":
      shapeSvg = `<path d="M12.5 5.5 H19.5 V12.5 H26.5 V19.5 H19.5 V26.5 H12.5 V19.5 H5.5 V12.5 H12.5 Z" fill="${v.fill}" stroke="${v.stroke}" stroke-width="2" stroke-linejoin="round" />`;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">${ring}${shapeSvg}</svg>`;
}
