"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Baby,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  ClipboardPlus,
  FileBarChart2,
  HeartPulse,
  LineChart as LineChartIcon,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Syringe,
  TrendingUp,
  UserCog,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { dataService } from "@/lib/data-service";
import {
  calculateAgeInMonths,
  formatAgeLabel,
  formatDateId,
  formatShortDateId,
  getGreetingId,
} from "@/lib/utils";
import { evaluateGrowthIndicator } from "@/lib/who-standards";
import type {
  ActivityLog,
  Child,
  ChildMeasurement,
  HealthArticle,
  Immunization,
  PosyanduSchedule,
  PregnantMother,
  Profile,
} from "@/types/database";

export default function DashboardPage() {
  const { user, isAdmin, isKader, isParent } = useAuth();
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<Child[]>([]);
  const [mothers, setMothers] = useState<PregnantMother[]>([]);
  const [measurements, setMeasurements] = useState<ChildMeasurement[]>([]);
  const [immunizations, setImmunizations] = useState<Immunization[]>([]);
  const [schedules, setSchedules] = useState<PosyanduSchedule[]>([]);
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const [c, meas, imm, sched, actLogs] = await Promise.all([
          dataService.getChildren(user),
          dataService.getMeasurements(undefined, user),
          dataService.getImmunizations(undefined, user),
          dataService.getSchedules(),
          dataService.getActivityLogs(6),
        ]);

        let mList: PregnantMother[] = [];
        let pList: Profile[] = [];
        let aList: HealthArticle[] = [];

        if (user?.role === "admin" || user?.role === "kader") {
          [mList, pList] = await Promise.all([
            dataService.getPregnantMothers(),
            dataService.getProfiles(),
          ]);
        } else {
          aList = await dataService.getArticles();
        }

        if (!active) return;
        setChildren(c);
        setMeasurements(meas);
        setImmunizations(imm);
        setSchedules(sched);
        setLogs(actLogs);
        setMothers(mList);
        setProfiles(pList);
        setArticles(aList.slice(0, 3));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user]);

  const roleCounts = useMemo(() => {
    return {
      admin: profiles.filter((p) => p.role === "admin").length,
      kader: profiles.filter((p) => p.role === "kader").length,
      orang_tua: profiles.filter((p) => p.role === "orang_tua").length,
      total: profiles.length,
    };
  }, [profiles]);

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const visitsThisMonth = useMemo(() => {
    const thisMonth = measurements.filter((m) =>
      m.examination_date.startsWith(currentMonthKey)
    );
    if (thisMonth.length > 0) return thisMonth.length;
    if (measurements.length > 0) {
      const latestMonth = measurements[0].examination_date.slice(0, 7);
      return measurements.filter((m) =>
        m.examination_date.startsWith(latestMonth)
      ).length;
    }
    return 0;
  }, [measurements, currentMonthKey]);

  const nextSchedule = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = schedules
      .filter(
        (s) =>
          s.status !== "dibatalkan" &&
          s.status !== "selesai" &&
          s.event_date >= today
      )
      .sort((a, b) => a.event_date.localeCompare(b.event_date));
    return upcoming[0] ?? schedules[0] ?? null;
  }, [schedules]);

  const scheduledImmunizations = useMemo(
    () => immunizations.filter((i) => i.status !== "selesai"),
    [immunizations]
  );

  const highRiskMothers = useMemo(
    () => mothers.filter((m) => m.pregnancy_status === "risiko_tinggi"),
    [mothers]
  );

  const visitChartData = useMemo(() => {
    const map = new Map<string, number>();
    measurements.forEach((m) => {
      const monthKey = m.examination_date.slice(0, 7);
      map.set(monthKey, (map.get(monthKey) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([ym, total]) => {
        const [y, mo] = ym.split("-");
        const d = new Date(Number(y), Number(mo) - 1, 1);
        const label = new Intl.DateTimeFormat("id-ID", {
          month: "short",
          year: "2-digit",
        }).format(d);
        return { bulan: label, kunjungan: total };
      });
  }, [measurements]);

  const weightTrendData = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    measurements.forEach((m) => {
      const monthKey = m.examination_date.slice(0, 7);
      const curr = map.get(monthKey) ?? { sum: 0, count: 0 };
      curr.sum += Number(m.weight);
      curr.count += 1;
      map.set(monthKey, curr);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([ym, val]) => {
        const [y, mo] = ym.split("-");
        const d = new Date(Number(y), Number(mo) - 1, 1);
        const label = new Intl.DateTimeFormat("id-ID", {
          month: "short",
          year: "2-digit",
        }).format(d);
        return {
          bulan: label,
          rataBerat: Number((val.sum / val.count).toFixed(2)),
        };
      });
  }, [measurements]);

  // ============================================================================
  // TAMPILAN 1: DASHBOARD ORANG TUA ("Buku KIA Digital Keluarga")
  // ============================================================================
  if (isParent) {
    return (
      <AppShell>
        <div className="space-y-5">
          {/* Hero Ramah Keluarga (Sky -> Teal -> Emerald) */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 via-teal-600 to-emerald-600 p-5 text-white shadow-md sm:p-6">
            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  <Baby className="h-3 w-3" />
                  Buku KIA Digital Keluarga
                </div>
                <p className="mt-2 text-xs font-semibold text-sky-100">
                  {getGreetingId()},
                </p>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {user?.full_name}
                </h1>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-200" />
                  <span>Dukuh Gatak 2, Kel. Ngestirejo, Tanjungsari</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  asChild
                  size="sm"
                  className="bg-white text-sky-700 hover:bg-sky-50"
                >
                  <Link href="/grafik-pertumbuhan">
                    <TrendingUp className="h-4 w-4" />
                    Grafik Pertumbuhan
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/imunisasi">
                    <Syringe className="h-4 w-4" />
                    Imunisasi Anak
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Kartu Anak Saya (Langsung tampil di Beranda Orang Tua) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-sky-800">
                Pantauan Anak Saya ({children.length})
              </h2>
              <Link
                href="/balita"
                className="text-xs font-semibold text-sky-700 hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            {loading ? (
              <div className="h-32 animate-pulse rounded-2xl bg-white" />
            ) : children.length === 0 ? (
              <Card className="border-sky-100">
                <CardContent className="p-5 text-center text-xs text-slate-500">
                  Belum ada data anak yang ditautkan ke akun Anda. Silakan
                  hubungi kader Posyandu Dukuh Gatak 2.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {children.map((child) => {
                  const childMeas = measurements.filter(
                    (m) => m.child_id === child.id
                  );
                  const latest = childMeas[0];
                  const indicator = latest
                    ? evaluateGrowthIndicator(
                        calculateAgeInMonths(
                          child.birth_date,
                          latest.examination_date
                        ),
                        child.gender,
                        Number(latest.weight),
                        Number(latest.height)
                      )
                    : null;

                  return (
                    <Card
                      key={child.id}
                      className="border-sky-100 hover:border-sky-300 transition-all"
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-11 w-11 items-center justify-center rounded-2xl font-extrabold ${
                                child.gender === "L"
                                  ? "bg-sky-100 text-sky-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {child.full_name.replace("[DEMO] ", "").charAt(0)}
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                {child.full_name}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {child.gender === "L" ? "Laki-laki" : "Perempuan"}{" "}
                                • {formatAgeLabel(child.birth_date)}
                              </p>
                            </div>
                          </div>
                          {indicator && (
                            <Badge
                              variant={
                                indicator.level === "perlu_perhatian"
                                  ? "warning"
                                  : "default"
                              }
                              className="text-[10px]"
                            >
                              {indicator.level === "perlu_perhatian"
                                ? "Konsultasi Nakes"
                                : "Sesuai WHO"}
                            </Badge>
                          )}
                        </div>

                        {latest ? (
                          <div className="grid grid-cols-3 gap-2 rounded-xl bg-sky-50/70 p-2.5 text-center text-xs">
                            <div>
                              <span className="text-[10px] text-slate-500 block">
                                Berat Terakhir
                              </span>
                              <span className="font-extrabold text-slate-900">
                                {latest.weight} kg
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">
                                Tinggi Terakhir
                              </span>
                              <span className="font-extrabold text-slate-900">
                                {latest.height} cm
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">
                                Pemeriksaan
                              </span>
                              <span className="font-semibold text-slate-700">
                                {formatShortDateId(latest.examination_date)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <p className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-400">
                            Belum ada riwayat penimbangan tercatat.
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <Link
                            href={`/grafik-pertumbuhan?childId=${child.id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:underline"
                          >
                            <LineChartIcon className="h-3.5 w-3.5" />
                            Grafik Pertumbuhan
                          </Link>
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/balita/${child.id}`}>
                              Detail Anak
                            </Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pengingat Jadwal Posyandu & Imunisasi Anak */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-sky-50/70">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-emerald-800">
                  <CalendarClock className="h-4 w-4" />
                  Jadwal Posyandu Mendatang
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {nextSchedule ? (
                  <>
                    <p className="text-sm font-bold text-slate-900">
                      {nextSchedule.title}
                    </p>
                    <p className="text-xs text-slate-600">
                      {formatDateId(nextSchedule.event_date)} •{" "}
                      {nextSchedule.event_time}
                    </p>
                    <p className="text-xs text-slate-500">
                      Lokasi: {nextSchedule.location}
                    </p>
                    <Button asChild size="sm" variant="outline" className="mt-2 bg-white">
                      <Link href="/jadwal">Lihat Kalender Kegiatan</Link>
                    </Button>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">
                    Belum ada jadwal Posyandu mendatang.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-sky-100">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-sky-800">
                  <Syringe className="h-4 w-4" />
                  Jadwal Imunisasi Anak Berikutnya
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {scheduledImmunizations.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Tidak ada jadwal imunisasi yang tertunda saat ini.
                  </p>
                ) : (
                  scheduledImmunizations.slice(0, 2).map((imm) => (
                    <div
                      key={imm.id}
                      className="flex items-center justify-between rounded-xl bg-sky-50/70 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {imm.vaccine_name}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          {imm.child?.full_name} •{" "}
                          {imm.next_schedule
                            ? formatDateId(imm.next_schedule)
                            : "Segera"}
                        </p>
                      </div>
                      <Badge variant="secondary">Terjadwal</Badge>
                    </div>
                  ))
                )}
                <Button asChild size="sm" variant="ghost" className="px-0 text-sky-700">
                  <Link href="/imunisasi">
                    Buka Timeline Imunisasi <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Grafik Pertumbuhan Anak & Artikel Edukasi Pilihan */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-sky-100">
              <CardHeader>
                <CardTitle>Tren Berat Badan Anak Saya</CardTitle>
                <CardDescription>
                  Rata-rata perkembangan berat badan (kg) dari pemeriksaan anak
                </CardDescription>
              </CardHeader>
              <CardContent>
                {weightTrendData.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    Belum ada data pemeriksaan anak.
                  </p>
                ) : (
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={weightTrendData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} width={35} unit=" kg" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="rataBerat"
                          name="Berat (kg)"
                          stroke="#0284c7"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: "#0284c7" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-sky-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-amber-600" />
                    Edukasi Kesehatan Ibu & Anak
                  </CardTitle>
                  <CardDescription>
                    Bacaan ringan untuk keluarga Dukuh Gatak 2
                  </CardDescription>
                </div>
                <Button asChild size="sm" variant="ghost">
                  <Link href="/edukasi">Semua</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {articles.map((art) => (
                  <Link
                    key={art.id}
                    href="/edukasi"
                    className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:border-sky-200 transition-colors"
                  >
                    <Badge variant="default" className="text-[10px]">
                      {art.category}
                    </Badge>
                    <h4 className="mt-1 text-xs font-bold text-slate-900 line-clamp-1">
                      {art.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">
                      {art.summary}
                    </p>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </AppShell>
    );
  }

  // ============================================================================
  // TAMPILAN 2: DASHBOARD ADMIN ("Panel Kendali & Manajemen Sistem")
  // ============================================================================
  if (isAdmin) {
    return (
      <AppShell>
        <div className="space-y-5">
          {/* Hero Command Center (Slate -> Indigo -> Sky) */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-900 to-sky-800 p-5 text-white shadow-md sm:p-6">
            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/30 border border-indigo-300/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-100">
                  <ShieldCheck className="h-3 w-3" />
                  Panel Administrator Sistem
                </div>
                <p className="mt-2 text-xs font-medium text-slate-300">
                  {getGreetingId()},
                </p>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  {user?.full_name}
                </h1>
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-slate-200">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span>
                    Dukuh Gatak 2, Kel. Ngestirejo, Kapanewon Tanjungsari, Gunungkidul
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  asChild
                  size="sm"
                  className="bg-indigo-500 text-white hover:bg-indigo-400"
                >
                  <Link href="/profil">
                    <UserCog className="h-4 w-4" />
                    Kelola Pengguna & Kader
                  </Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link href="/laporan">
                    <FileBarChart2 className="h-4 w-4" />
                    Export Laporan
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* KPI Administrasi & Cakupan */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card className="border-indigo-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Pengguna Sistem
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {loading ? "..." : roleCounts.total}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {roleCounts.admin} Admin • {roleCounts.kader} Kader •{" "}
                  {roleCounts.orang_tua} Ortu
                </p>
              </CardContent>
            </Card>

            <Card className="border-indigo-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Total Balita
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Baby className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {loading ? "..." : children.length}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {children.filter((c) => c.is_active).length} aktif •{" "}
                  {children.filter((c) => !c.is_active).length} nonaktif
                </p>
              </CardContent>
            </Card>

            <Card className="border-indigo-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Total Ibu Hamil
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <HeartPulse className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {loading ? "..." : mothers.length}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {highRiskMothers.length} pantauan khusus
                </p>
              </CardContent>
            </Card>

            <Card className="border-indigo-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Kunjungan Bulan Ini
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Activity className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {loading ? "..." : visitsThisMonth}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {schedules.length} total agenda Posyandu
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Panel Khusus Admin: Kontrol Manajemen & Pengaturan */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Link
              href="/profil"
              className="rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-xs hover:border-indigo-300 transition-colors"
            >
              <UserCog className="h-5 w-5 text-indigo-600" />
              <p className="mt-2 text-xs font-bold text-slate-900">
                Manajemen Role User
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Atur akun Admin, Kader & Ortu
              </p>
            </Link>
            <Link
              href="/profil"
              className="rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-xs hover:border-indigo-300 transition-colors"
            >
              <Building2 className="h-5 w-5 text-sky-600" />
              <p className="mt-2 text-xs font-bold text-slate-900">
                Identitas Posyandu
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Profil Dukuh Gatak 2 & Ketua
              </p>
            </Link>
            <Link
              href="/laporan"
              className="rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-xs hover:border-indigo-300 transition-colors"
            >
              <FileBarChart2 className="h-5 w-5 text-emerald-600" />
              <p className="mt-2 text-xs font-bold text-slate-900">
                Laporan PDF & Excel
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Rekap Harian/Bulanan/Tahunan
              </p>
            </Link>
            <Link
              href="/edukasi"
              className="rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-xs hover:border-indigo-300 transition-colors"
            >
              <BookOpen className="h-5 w-5 text-amber-600" />
              <p className="mt-2 text-xs font-bold text-slate-900">
                Kelola Artikel Edukasi
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Publikasi informasi kesehatan
              </p>
            </Link>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Statistik Kunjungan Posyandu</CardTitle>
                <CardDescription>
                  Rekap kunjungan penimbangan bulanan seluruh balita
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={visitChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
                      <Tooltip />
                      <Bar
                        dataKey="kunjungan"
                        name="Kunjungan"
                        fill="#4f46e5"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rata-Rata Berat Badan Balita</CardTitle>
                <CardDescription>
                  Tren berat badan rata-rata peserta Posyandu (kg)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} width={35} unit=" kg" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="rataBerat"
                        name="Rata-rata BB (kg)"
                        stroke="#0284c7"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "#0284c7" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Log Aktivitas Audit */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Log Aktivitas Sistem</CardTitle>
                <CardDescription>
                  Pemantauan aktivitas kader dan pembaruan data terbaru
                </CardDescription>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/jadwal">
                  <CalendarDays className="h-4 w-4" />
                  Jadwal ({schedules.length})
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100">
                {logs.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                      <p className="text-xs sm:text-sm text-slate-700">
                        {item.activity}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatShortDateId(item.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  // ============================================================================
  // TAMPILAN 3: DASHBOARD KADER POSYANDU ("Meja Pelayanan Lapangan")
  // ============================================================================
  return (
    <AppShell>
      <div className="space-y-5">
        {/* Hero Meja Pelayanan Kader (Emerald -> Teal) */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 p-5 text-white shadow-md sm:p-6">
          <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                <Stethoscope className="h-3 w-3" />
                Meja Pelayanan Kader Posyandu
              </div>
              <p className="mt-2 text-xs font-semibold text-emerald-100">
                {getGreetingId()},
              </p>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                {user?.full_name}
              </h1>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-200" />
                <span>
                  Dukuh Gatak 2, Kel. Ngestirejo, Kapanewon Tanjungsari
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                size="sm"
                className="bg-white text-emerald-700 hover:bg-emerald-50"
              >
                <Link href="/pemeriksaan">
                  <ClipboardPlus className="h-4 w-4" />
                  Catat Pemeriksaan Balita
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/pemeriksaan-ibu-hamil">
                  <HeartPulse className="h-4 w-4" />
                  Periksa Ibu Hamil
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/balita/tambah">
                  <Baby className="h-4 w-4" />
                  + Balita
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Stat Cards Kader */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Balita Terdaftar
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Baby className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {loading ? "..." : children.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {children.filter((c) => c.is_active).length} peserta aktif
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Ibu Hamil
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <HeartPulse className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {loading ? "..." : mothers.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {highRiskMothers.length} perlu pantau khusus
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Kunjungan Bulan Ini
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                  <Activity className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {loading ? "..." : visitsThisMonth}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Penimbangan tercatat
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Imunisasi Terjadwal
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Syringe className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {loading ? "..." : scheduledImmunizations.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Menunggu pemberian
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Prioritas Pelayanan Kader: Imunisasi Terjadwal & Ibu Hamil Pantauan Khusus */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="border-emerald-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Syringe className="h-4 w-4 text-sky-600" />
                  Antrean Imunisasi Terjadwal
                </CardTitle>
                <CardDescription>
                  Balita yang perlu mendapatkan imunisasi berikutnya
                </CardDescription>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/imunisasi">Kelola</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {scheduledImmunizations.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Semua jadwal imunisasi telah selesai.
                </p>
              ) : (
                scheduledImmunizations.slice(0, 3).map((imm) => (
                  <div
                    key={imm.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {imm.child?.full_name || "Balita"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {imm.vaccine_name} •{" "}
                        {imm.next_schedule
                          ? formatDateId(imm.next_schedule)
                          : "-"}
                      </p>
                    </div>
                    <Badge variant="secondary">{imm.status}</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-amber-100">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Ibu Hamil Perlu Pantauan Khusus
                </CardTitle>
                <CardDescription>
                  Prioritas kunjungan dan pemeriksaan kehamilan kader
                </CardDescription>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/ibu-hamil">Daftar</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {highRiskMothers.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Tidak ada ibu hamil dengan status pantau khusus saat ini.
                </p>
              ) : (
                highRiskMothers.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/60 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{m.full_name}</p>
                      <p className="text-[11px] text-slate-600">
                        HPL: {formatDateId(m.estimated_delivery_date)} •{" "}
                        {m.address}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="secondary">
                      <Link href={`/pemeriksaan-ibu-hamil?motherId=${m.id}`}>
                        Periksa
                      </Link>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Next Schedule Banner */}
        <Card className="border-emerald-100 bg-gradient-to-r from-emerald-50/80 to-sky-50/70">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Jadwal Pelayanan Berikutnya
                </span>
                {nextSchedule ? (
                  <>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                      {nextSchedule.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {formatDateId(nextSchedule.event_date)} •{" "}
                      {nextSchedule.event_time} • {nextSchedule.location}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    Belum ada jadwal kegiatan mendatang.
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm" className="bg-white">
                <Link href="/jadwal">Kelola Jadwal</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/laporan">Buat Laporan</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Grafik Jumlah Kunjungan</CardTitle>
              <CardDescription>
                Jumlah penimbangan balita per bulan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={visitChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} width={30} />
                    <Tooltip />
                    <Bar
                      dataKey="kunjungan"
                      name="Kunjungan"
                      fill="#059669"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Perkembangan Berat Badan Balita</CardTitle>
              <CardDescription>
                Tren rata-rata berat badan (kg) dari pemeriksaan bulanan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="bulan" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} width={35} unit=" kg" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="rataBerat"
                      name="Rata-rata BB (kg)"
                      stroke="#0284c7"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#0284c7" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Aktivitas Kader Terbaru */}
        <Card>
          <CardHeader>
            <CardTitle>Aktivitas Pelayanan Terbaru</CardTitle>
            <CardDescription>
              Catatan kegiatan kader di Posyandu Dukuh Gatak 2
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100">
              {logs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    <p className="text-xs sm:text-sm text-slate-700">
                      {item.activity}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {formatShortDateId(item.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
