"use client";

import Link from "next/link";
import {
  Baby,
  BookOpen,
  ChevronRight,
  FileBarChart2,
  HeartPulse,
  LineChart,
  Syringe,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Card, CardContent } from "@/components/ui/card";

const MENU_ITEMS = [
  {
    title: "Data Balita",
    desc: "Kelola pendaftaran, profil lengkap, NIK terbatas, dan status peserta balita.",
    href: "/balita",
    icon: Baby,
    color: "bg-emerald-50 text-emerald-600",
    staffOnly: false,
  },
  {
    title: "Data Ibu Hamil",
    desc: "Catatan ibu hamil, HPHT, HPL otomatis, dan status kehamilan.",
    href: "/ibu-hamil",
    icon: HeartPulse,
    color: "bg-rose-50 text-rose-600",
    staffOnly: true,
  },
  {
    title: "Data Imunisasi",
    desc: "Timeline imunisasi balita, status pemberian, dan jadwal vaksin berikutnya.",
    href: "/imunisasi",
    icon: Syringe,
    color: "bg-sky-50 text-sky-600",
    staffOnly: false,
  },
  {
    title: "Grafik Pertumbuhan WHO",
    desc: "Pemantauan kurva berat badan & tinggi badan berdasarkan standar WHO.",
    href: "/grafik-pertumbuhan",
    icon: LineChart,
    color: "bg-teal-50 text-teal-600",
    staffOnly: false,
  },
  {
    title: "Edukasi Kesehatan",
    desc: "Artikel gizi balita, ASI eksklusif, MPASI lokal, dan pencegahan stunting.",
    href: "/edukasi",
    icon: BookOpen,
    color: "bg-amber-50 text-amber-600",
    staffOnly: false,
  },
  {
    title: "Laporan Posyandu",
    desc: "Rekap harian/bulanan/tahunan dengan Export PDF, Excel, dan Cetak.",
    href: "/laporan",
    icon: FileBarChart2,
    color: "bg-indigo-50 text-indigo-600",
    staffOnly: true,
  },
];

export default function DataHubPage() {
  const { isStaff } = useAuth();

  const items = MENU_ITEMS.filter((item) => !item.staffOnly || isStaff);

  return (
    <AppShell
      title="Pusat Data & Layanan"
      subtitle="Pilih modul data atau laporan Posyandu Dukuh Gatak 2"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="transition-all hover:border-emerald-200 hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-bold text-slate-900">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                      {item.desc}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-300" />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
