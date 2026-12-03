import type { Gender } from "@/types/database";

export interface WhoBandPoint {
  month: number;
  sdNeg3: number;
  sdNeg2: number;
  median: number;
  sdPos2: number;
  sdPos3: number;
}

/**
 * Kurva Referensi Standar Pertumbuhan Anak WHO (0-60 bulan)
 * Berat Badan menurut Umur (BB/U, kg) dan Panjang/Tinggi Badan menurut Umur (PB/TB/U, cm).
 * Digunakan sebagai indikator pemantauan non-diagnostik di Posyandu.
 */
const WHO_WEIGHT_BOYS: WhoBandPoint[] = [
  { month: 0, sdNeg3: 2.1, sdNeg2: 2.5, median: 3.3, sdPos2: 4.4, sdPos3: 5.0 },
  { month: 3, sdNeg3: 4.4, sdNeg2: 5.0, median: 6.4, sdPos2: 8.0, sdPos3: 9.0 },
  { month: 6, sdNeg3: 5.7, sdNeg2: 6.4, median: 7.9, sdPos2: 9.8, sdPos3: 10.9 },
  { month: 9, sdNeg3: 6.6, sdNeg2: 7.1, median: 8.9, sdPos2: 11.0, sdPos3: 12.1 },
  { month: 12, sdNeg3: 6.9, sdNeg2: 7.7, median: 9.6, sdPos2: 12.0, sdPos3: 13.3 },
  { month: 18, sdNeg3: 7.8, sdNeg2: 8.8, median: 10.9, sdPos2: 13.7, sdPos3: 15.3 },
  { month: 24, sdNeg3: 8.6, sdNeg2: 9.7, median: 12.2, sdPos2: 15.3, sdPos3: 17.1 },
  { month: 30, sdNeg3: 9.4, sdNeg2: 10.5, median: 13.3, sdPos2: 16.9, sdPos3: 19.0 },
  { month: 36, sdNeg3: 10.0, sdNeg2: 11.3, median: 14.3, sdPos2: 18.3, sdPos3: 20.7 },
  { month: 42, sdNeg3: 10.7, sdNeg2: 12.0, median: 15.3, sdPos2: 19.7, sdPos3: 22.4 },
  { month: 48, sdNeg3: 11.2, sdNeg2: 12.7, median: 16.3, sdPos2: 21.2, sdPos3: 24.2 },
  { month: 54, sdNeg3: 11.8, sdNeg2: 13.4, median: 17.3, sdPos2: 22.7, sdPos3: 26.0 },
  { month: 60, sdNeg3: 12.4, sdNeg2: 14.1, median: 18.3, sdPos2: 24.2, sdPos3: 27.9 },
];

const WHO_WEIGHT_GIRLS: WhoBandPoint[] = [
  { month: 0, sdNeg3: 2.0, sdNeg2: 2.4, median: 3.2, sdPos2: 4.2, sdPos3: 4.8 },
  { month: 3, sdNeg3: 4.0, sdNeg2: 4.5, median: 5.8, sdPos2: 7.5, sdPos3: 8.5 },
  { month: 6, sdNeg3: 5.1, sdNeg2: 5.7, median: 7.3, sdPos2: 9.3, sdPos3: 10.4 },
  { month: 9, sdNeg3: 5.8, sdNeg2: 6.5, median: 8.2, sdPos2: 10.5, sdPos3: 11.8 },
  { month: 12, sdNeg3: 6.3, sdNeg2: 7.0, median: 8.9, sdPos2: 11.5, sdPos3: 13.0 },
  { month: 18, sdNeg3: 7.2, sdNeg2: 8.1, median: 10.2, sdPos2: 13.2, sdPos3: 14.9 },
  { month: 24, sdNeg3: 8.1, sdNeg2: 9.0, median: 11.5, sdPos2: 14.8, sdPos3: 16.8 },
  { month: 30, sdNeg3: 8.8, sdNeg2: 9.8, median: 12.7, sdPos2: 16.5, sdPos3: 18.7 },
  { month: 36, sdNeg3: 9.6, sdNeg2: 10.8, median: 13.9, sdPos2: 18.1, sdPos3: 20.6 },
  { month: 42, sdNeg3: 10.2, sdNeg2: 11.6, median: 15.0, sdPos2: 19.8, sdPos3: 22.6 },
  { month: 48, sdNeg3: 10.9, sdNeg2: 12.3, median: 16.1, sdPos2: 21.5, sdPos3: 24.7 },
  { month: 54, sdNeg3: 11.5, sdNeg2: 13.0, median: 17.2, sdPos2: 23.2, sdPos3: 26.8 },
  { month: 60, sdNeg3: 12.1, sdNeg2: 13.7, median: 18.2, sdPos2: 24.9, sdPos3: 28.9 },
];

const WHO_HEIGHT_BOYS: WhoBandPoint[] = [
  { month: 0, sdNeg3: 44.2, sdNeg2: 46.1, median: 49.9, sdPos2: 53.7, sdPos3: 55.6 },
  { month: 3, sdNeg3: 55.3, sdNeg2: 57.3, median: 61.4, sdPos2: 65.5, sdPos3: 67.6 },
  { month: 6, sdNeg3: 61.2, sdNeg2: 63.3, median: 67.6, sdPos2: 71.9, sdPos3: 74.0 },
  { month: 9, sdNeg3: 65.2, sdNeg2: 67.5, median: 72.0, sdPos2: 76.5, sdPos3: 78.7 },
  { month: 12, sdNeg3: 68.6, sdNeg2: 71.0, median: 75.7, sdPos2: 80.5, sdPos3: 82.9 },
  { month: 18, sdNeg3: 74.2, sdNeg2: 76.9, median: 82.3, sdPos2: 87.7, sdPos3: 90.4 },
  { month: 24, sdNeg3: 78.7, sdNeg2: 81.7, median: 87.8, sdPos2: 93.9, sdPos3: 97.0 },
  { month: 30, sdNeg3: 82.1, sdNeg2: 85.1, median: 91.9, sdPos2: 98.7, sdPos3: 102.1 },
  { month: 36, sdNeg3: 85.0, sdNeg2: 88.7, median: 96.1, sdPos2: 103.5, sdPos3: 107.2 },
  { month: 42, sdNeg3: 87.8, sdNeg2: 91.9, median: 99.9, sdPos2: 107.9, sdPos3: 111.9 },
  { month: 48, sdNeg3: 90.7, sdNeg2: 94.9, median: 103.3, sdPos2: 111.7, sdPos3: 115.9 },
  { month: 54, sdNeg3: 93.4, sdNeg2: 97.8, median: 106.7, sdPos2: 115.5, sdPos3: 119.9 },
  { month: 60, sdNeg3: 96.1, sdNeg2: 100.7, median: 110.0, sdPos2: 119.2, sdPos3: 123.9 },
];

const WHO_HEIGHT_GIRLS: WhoBandPoint[] = [
  { month: 0, sdNeg3: 43.6, sdNeg2: 45.4, median: 49.1, sdPos2: 52.9, sdPos3: 54.7 },
  { month: 3, sdNeg3: 53.5, sdNeg2: 55.6, median: 59.8, sdPos2: 64.0, sdPos3: 66.1 },
  { month: 6, sdNeg3: 58.9, sdNeg2: 61.2, median: 65.7, sdPos2: 70.3, sdPos3: 72.5 },
  { month: 9, sdNeg3: 62.9, sdNeg2: 65.3, median: 70.1, sdPos2: 75.0, sdPos3: 77.4 },
  { month: 12, sdNeg3: 66.3, sdNeg2: 68.9, median: 74.0, sdPos2: 79.2, sdPos3: 81.7 },
  { month: 18, sdNeg3: 72.0, sdNeg2: 74.9, median: 80.7, sdPos2: 86.5, sdPos3: 89.4 },
  { month: 24, sdNeg3: 76.7, sdNeg2: 80.0, median: 86.4, sdPos2: 92.9, sdPos3: 96.1 },
  { month: 30, sdNeg3: 80.3, sdNeg2: 83.6, median: 90.7, sdPos2: 97.7, sdPos3: 101.3 },
  { month: 36, sdNeg3: 83.6, sdNeg2: 87.4, median: 95.1, sdPos2: 102.7, sdPos3: 106.5 },
  { month: 42, sdNeg3: 86.7, sdNeg2: 90.9, median: 99.0, sdPos2: 107.2, sdPos3: 111.3 },
  { month: 48, sdNeg3: 89.8, sdNeg2: 94.1, median: 102.7, sdPos2: 111.3, sdPos3: 115.7 },
  { month: 54, sdNeg3: 92.6, sdNeg2: 97.1, median: 106.2, sdPos2: 115.2, sdPos3: 119.8 },
  { month: 60, sdNeg3: 95.2, sdNeg2: 99.9, median: 109.4, sdPos2: 118.9, sdPos3: 123.7 },
];

export function getWhoReferenceSeries(
  metric: "weight" | "height",
  gender: Gender
): WhoBandPoint[] {
  if (metric === "weight") {
    return gender === "L" ? WHO_WEIGHT_BOYS : WHO_WEIGHT_GIRLS;
  }
  return gender === "L" ? WHO_HEIGHT_BOYS : WHO_HEIGHT_GIRLS;
}

export function interpolateWhoPoint(
  series: WhoBandPoint[],
  ageMonths: number
): WhoBandPoint {
  const clamped = Math.max(0, Math.min(60, ageMonths));
  for (let i = 0; i < series.length - 1; i++) {
    const curr = series[i];
    const next = series[i + 1];
    if (clamped >= curr.month && clamped <= next.month) {
      const t = (clamped - curr.month) / (next.month - curr.month);
      return {
        month: clamped,
        sdNeg3: Number((curr.sdNeg3 + t * (next.sdNeg3 - curr.sdNeg3)).toFixed(2)),
        sdNeg2: Number((curr.sdNeg2 + t * (next.sdNeg2 - curr.sdNeg2)).toFixed(2)),
        median: Number((curr.median + t * (next.median - curr.median)).toFixed(2)),
        sdPos2: Number((curr.sdPos2 + t * (next.sdPos2 - curr.sdPos2)).toFixed(2)),
        sdPos3: Number((curr.sdPos3 + t * (next.sdPos3 - curr.sdPos3)).toFixed(2)),
      };
    }
  }
  return series[series.length - 1];
}

export interface GrowthIndicator {
  level: "sesuai" | "perlu_perhatian";
  weightLabel: string;
  heightLabel: string;
  advisoryMessage: string;
}

/**
 * Menghitung indikator pemantauan non-diagnostik berdasarkan kurva referensi WHO.
 * Sesuai pedoman: TIDAK memberikan diagnosis medis otomatis.
 */
export function evaluateGrowthIndicator(
  ageMonths: number,
  gender: Gender,
  weight: number,
  height: number
): GrowthIndicator {
  const wRef = interpolateWhoPoint(getWhoReferenceSeries("weight", gender), ageMonths);
  const hRef = interpolateWhoPoint(getWhoReferenceSeries("height", gender), ageMonths);

  let weightLabel = "Berat badan berada di rentang referensi WHO";
  let weightAttention = false;

  if (weight < wRef.sdNeg2) {
    weightLabel = "Berat badan di bawah garis -2 SD referensi WHO";
    weightAttention = true;
  } else if (weight > wRef.sdPos2) {
    weightLabel = "Berat badan di atas garis +2 SD referensi WHO";
    weightAttention = true;
  }

  let heightLabel = "Tinggi/panjang badan berada di rentang referensi WHO";
  let heightAttention = false;

  if (height < hRef.sdNeg2) {
    heightLabel = "Tinggi/panjang badan di bawah garis -2 SD referensi WHO";
    heightAttention = true;
  } else if (height > hRef.sdPos2) {
    heightLabel = "Tinggi/panjang badan di atas garis +2 SD referensi WHO";
  }

  const needsAttention = weightAttention || heightAttention;

  return {
    level: needsAttention ? "perlu_perhatian" : "sesuai",
    weightLabel,
    heightLabel,
    advisoryMessage: needsAttention
      ? "Indikator pemantauan menunjukkan nilai di luar rentang standar WHO (-2 SD s/d +2 SD). Hasil ini bukan diagnosis medis; disarankan agar orang tua berkonsultasi dengan bidan desa atau tenaga kesehatan di Puskesmas Tanjungsari untuk evaluasi lebih lanjut."
      : "Hasil pengukuran berada dalam rentang pemantauan kurva referensi WHO. Teruskan pemantauan rutin setiap bulan di Posyandu.",
  };
}
