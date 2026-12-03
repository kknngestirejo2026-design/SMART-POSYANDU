"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Baby,
  CheckCircle2,
  ClipboardPlus,
  LineChart as LineChartIcon,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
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
import { EmptyState } from "@/components/ui/empty-state";
import { Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import {
  calculateAgeInMonths,
  formatAgeLabel,
  formatDateId,
} from "@/lib/utils";
import {
  evaluateGrowthIndicator,
  getWhoReferenceSeries,
  interpolateWhoPoint,
} from "@/lib/who-standards";
import type { Child, ChildMeasurement } from "@/types/database";

function GrafikPertumbuhanContent() {
  const { user, isStaff } = useAuth();
  const searchParams = useSearchParams();
  const initialChildId = searchParams.get("childId") ?? "";

  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState(initialChildId);
  const [measurements, setMeasurements] = useState<ChildMeasurement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const list = await dataService.getChildren(user);
        if (!active) return;
        setChildren(list);
        if (initialChildId && list.some((c) => c.id === initialChildId)) {
          setSelectedChildId(initialChildId);
        } else if (list.length > 0 && !selectedChildId) {
          setSelectedChildId(list[0].id);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    if (!selectedChildId || !user) {
      setMeasurements([]);
      return;
    }
    dataService
      .getMeasurements(selectedChildId, user)
      .then((list) =>
        setMeasurements(
          [...list].sort((a, b) =>
            a.examination_date.localeCompare(b.examination_date)
          )
        )
      )
      .catch(() => setMeasurements([]));
  }, [selectedChildId, user]);

  const selectedChild = useMemo(
    () => children.find((c) => c.id === selectedChildId) ?? null,
    [children, selectedChildId]
  );

  // Build WHO + Child measurement chart series
  const weightChartData = useMemo(() => {
    if (!selectedChild) return [];
    const whoSeries = getWhoReferenceSeries("weight", selectedChild.gender);
    const maxAge = Math.max(
      24,
      calculateAgeInMonths(selectedChild.birth_date) + 3
    );

    const pointsMap = new Map<
      number,
      {
        usiaBulan: number;
        sdNeg2: number;
        median: number;
        sdPos2: number;
        beratAnak?: number;
      }
    >();

    whoSeries
      .filter((p) => p.month <= Math.min(60, maxAge))
      .forEach((p) => {
        pointsMap.set(p.month, {
          usiaBulan: p.month,
          sdNeg2: p.sdNeg2,
          median: p.median,
          sdPos2: p.sdPos2,
        });
      });

    measurements.forEach((m) => {
      const mAge = calculateAgeInMonths(
        selectedChild.birth_date,
        m.examination_date
      );
      const ref = interpolateWhoPoint(whoSeries, mAge);
      pointsMap.set(mAge, {
        usiaBulan: mAge,
        sdNeg2: ref.sdNeg2,
        median: ref.median,
        sdPos2: ref.sdPos2,
        beratAnak: Number(m.weight),
      });
    });

    return Array.from(pointsMap.values()).sort(
      (a, b) => a.usiaBulan - b.usiaBulan
    );
  }, [selectedChild, measurements]);

  const heightChartData = useMemo(() => {
    if (!selectedChild) return [];
    const whoSeries = getWhoReferenceSeries("height", selectedChild.gender);
    const maxAge = Math.max(
      24,
      calculateAgeInMonths(selectedChild.birth_date) + 3
    );

    const pointsMap = new Map<
      number,
      {
        usiaBulan: number;
        sdNeg2: number;
        median: number;
        sdPos2: number;
        tinggiAnak?: number;
      }
    >();

    whoSeries
      .filter((p) => p.month <= Math.min(60, maxAge))
      .forEach((p) => {
        pointsMap.set(p.month, {
          usiaBulan: p.month,
          sdNeg2: p.sdNeg2,
          median: p.median,
          sdPos2: p.sdPos2,
        });
      });

    measurements.forEach((m) => {
      const mAge = calculateAgeInMonths(
        selectedChild.birth_date,
        m.examination_date
      );
      const ref = interpolateWhoPoint(whoSeries, mAge);
      pointsMap.set(mAge, {
        usiaBulan: mAge,
        sdNeg2: ref.sdNeg2,
        median: ref.median,
        sdPos2: ref.sdPos2,
        tinggiAnak: Number(m.height),
      });
    });

    return Array.from(pointsMap.values()).sort(
      (a, b) => a.usiaBulan - b.usiaBulan
    );
  }, [selectedChild, measurements]);

  const latestMeas = measurements[measurements.length - 1] ?? null;
  const latestIndicator =
    selectedChild && latestMeas
      ? evaluateGrowthIndicator(
          calculateAgeInMonths(
            selectedChild.birth_date,
            latestMeas.examination_date
          ),
          selectedChild.gender,
          Number(latestMeas.weight),
          Number(latestMeas.height)
        )
      : null;

  if (loading) {
    return <div className="h-48 animate-pulse rounded-2xl bg-white" />;
  }

  if (children.length === 0) {
    return (
      <EmptyState
        icon={Baby}
        title="Belum ada data balita"
        description="Belum ada balita yang tersedia untuk menampilkan grafik pertumbuhan."
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Child selector */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="select-child-growth">Pilih Balita</Label>
            <Select
              id="select-child-growth"
              value={selectedChildId}
              onChange={(e) => setSelectedChildId(e.target.value)}
            >
              {children.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.full_name} — {c.gender === "L" ? "Laki-laki" : "Perempuan"} (
                  {formatAgeLabel(c.birth_date)})
                </option>
              ))}
            </Select>
          </div>
          {isStaff && selectedChild && (
            <Button asChild size="sm">
              <Link href={`/pemeriksaan?childId=${selectedChild.id}`}>
                <ClipboardPlus className="h-4 w-4" />
                Catat Pemeriksaan Baru
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Non-diagnostic WHO Indicator Banner */}
      {selectedChild && latestIndicator && latestMeas && (
        <div
          className={`rounded-2xl border p-4 ${
            latestIndicator.level === "perlu_perhatian"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <div className="flex items-start gap-3">
            {latestIndicator.level === "perlu_perhatian" ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold">
                  Indikator Pemantauan WHO — {selectedChild.full_name}
                </span>
                <Badge
                  variant={
                    latestIndicator.level === "perlu_perhatian"
                      ? "warning"
                      : "default"
                  }
                >
                  BB: {latestMeas.weight} kg | TB: {latestMeas.height} cm
                </Badge>
              </div>
              <p className="text-xs font-medium">
                {latestIndicator.weightLabel} • {latestIndicator.heightLabel}
              </p>
              <p className="text-xs opacity-90">{latestIndicator.advisoryMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChartIcon className="h-4 w-4 text-emerald-600" />
              Berat Badan menurut Umur (BB/U WHO)
            </CardTitle>
            <CardDescription>
              Kurva referensi WHO ({selectedChild?.gender === "L" ? "Anak Laki-laki" : "Anak Perempuan"}) vs hasil penimbangan anak (kg)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="usiaBulan"
                    tick={{ fontSize: 11 }}
                    unit=" bln"
                  />
                  <YAxis tick={{ fontSize: 11 }} width={35} unit=" kg" />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="sdPos2"
                    name="+2 SD (Batas Atas)"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="median"
                    name="Median WHO"
                    stroke="#10b981"
                    strokeDasharray="3 3"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="sdNeg2"
                    name="-2 SD (Batas Bawah)"
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="beratAnak"
                    name="Berat Anak (kg)"
                    stroke="#0284c7"
                    strokeWidth={3}
                    connectNulls
                    dot={{ r: 5, fill: "#0284c7" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChartIcon className="h-4 w-4 text-sky-600" />
              Tinggi/Panjang Badan menurut Umur (TB/U WHO)
            </CardTitle>
            <CardDescription>
              Kurva referensi WHO ({selectedChild?.gender === "L" ? "Anak Laki-laki" : "Anak Perempuan"}) vs hasil pengukuran anak (cm)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={heightChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="usiaBulan"
                    tick={{ fontSize: 11 }}
                    unit=" bln"
                  />
                  <YAxis tick={{ fontSize: 11 }} width={38} unit=" cm" />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="sdPos2"
                    name="+2 SD (Batas Atas)"
                    stroke="#94a3b8"
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="median"
                    name="Median WHO"
                    stroke="#10b981"
                    strokeDasharray="3 3"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="sdNeg2"
                    name="-2 SD (Batas Bawah)"
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="tinggiAnak"
                    name="Tinggi Anak (cm)"
                    stroke="#059669"
                    strokeWidth={3}
                    connectNulls
                    dot={{ r: 5, fill: "#059669" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tren Pertumbuhan Berdasarkan Waktu */}
      <Card>
        <CardHeader>
          <CardTitle>Tren Pertumbuhan Berdasarkan Waktu</CardTitle>
          <CardDescription>
            Perubahan berat badan dan tinggi badan antar kunjungan
          </CardDescription>
        </CardHeader>
        <CardContent>
          {measurements.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Belum ada data pemeriksaan untuk anak ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Tanggal</th>
                    <th className="px-3 py-2.5">Usia</th>
                    <th className="px-3 py-2.5">Berat (kg)</th>
                    <th className="px-3 py-2.5">Tinggi (cm)</th>
                    <th className="px-3 py-2.5">Kenaikan BB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {measurements.map((m, idx) => {
                    const prev = idx > 0 ? measurements[idx - 1] : null;
                    const deltaW = prev
                      ? Number((Number(m.weight) - Number(prev.weight)).toFixed(2))
                      : null;
                    const ageM = selectedChild
                      ? calculateAgeInMonths(
                          selectedChild.birth_date,
                          m.examination_date
                        )
                      : 0;
                    return (
                      <tr key={m.id}>
                        <td className="px-3 py-2.5 font-medium">
                          {formatDateId(m.examination_date)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-500">
                          {ageM} bln
                        </td>
                        <td className="px-3 py-2.5 font-bold">{m.weight} kg</td>
                        <td className="px-3 py-2.5 font-bold">{m.height} cm</td>
                        <td className="px-3 py-2.5">
                          {deltaW === null ? (
                            <span className="text-slate-400">Awal</span>
                          ) : (
                            <Badge
                              variant={deltaW >= 0 ? "default" : "warning"}
                              className="text-[10px]"
                            >
                              {deltaW >= 0 ? `+${deltaW}` : deltaW} kg
                            </Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function GrafikPertumbuhanPage() {
  return (
    <AppShell
      title="Grafik Pertumbuhan Balita"
      subtitle="Pemantauan kurva tumbuh kembang berdasarkan standar referensi WHO"
    >
      <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white" />}>
        <GrafikPertumbuhanContent />
      </Suspense>
    </AppShell>
  );
}
