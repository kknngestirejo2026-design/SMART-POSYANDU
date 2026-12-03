import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateId(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortDateId(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function calculateAgeInMonths(
  birthDateStr: string,
  referenceDateStr?: string
): number {
  const birth = new Date(birthDateStr);
  const ref = referenceDateStr ? new Date(referenceDateStr) : new Date();
  if (Number.isNaN(birth.getTime()) || Number.isNaN(ref.getTime())) return 0;

  let months =
    (ref.getFullYear() - birth.getFullYear()) * 12 +
    (ref.getMonth() - birth.getMonth());
  if (ref.getDate() < birth.getDate()) {
    months -= 1;
  }
  return Math.max(0, months);
}

export function formatAgeLabel(birthDateStr: string): string {
  const totalMonths = calculateAgeInMonths(birthDateStr);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  if (years === 0) {
    return `${months} bulan`;
  }
  if (months === 0) {
    return `${years} tahun`;
  }
  return `${years} thn ${months} bln`;
}

/**
 * Menyamarkan NIK demi privasi data kependudukan (hanya menampilkan 4 digit awal & 2 digit akhir).
 */
export function maskNik(nik: string | null | undefined): string {
  if (!nik) return "Belum diisi";
  const cleaned = nik.trim();
  if (cleaned.length < 8) return "************";
  return `${cleaned.slice(0, 4)}********${cleaned.slice(-4)}`;
}

/**
 * Menghitung Perkiraan Tanggal Persalinan (HPL) menggunakan Rumus Naegele:
 * HPHT + 7 hari - 3 bulan + 1 tahun (= +280 hari)
 */
export function calculateHplFromHpht(hphtStr: string): string {
  if (!hphtStr) return "";
  const date = new Date(hphtStr);
  if (Number.isNaN(date.getTime())) return "";
  date.setDate(date.getDate() + 280);
  return date.toISOString().split("T")[0];
}

export function calculateGestationalWeeks(hphtStr: string): number {
  if (!hphtStr) return 0;
  const hpht = new Date(hphtStr);
  const now = new Date();
  if (Number.isNaN(hpht.getTime())) return 0;
  const diffDays = Math.floor((now.getTime() - hpht.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, Math.min(45, Math.floor(diffDays / 7)));
}

export function getGreetingId(): string {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case "admin":
      return "Admin Posyandu";
    case "kader":
      return "Kader Posyandu";
    case "orang_tua":
      return "Orang Tua / Wali";
    default:
      return role;
  }
}
