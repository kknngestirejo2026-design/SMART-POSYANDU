"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardPlus,
  LineChart,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import { calculateAgeInMonths, formatDateId } from "@/lib/utils";
import { evaluateGrowthIndicator } from "@/lib/who-standards";
import type { Child, ChildMeasurement } from "@/types/database";

function PemeriksaanContent() {
  const { user, isStaff } = useAuth();
  const searchParams = useSearchParams();
  const initialChildId = searchParams.get("childId") ?? "";

  const [children, setChildren] = useState<Child[]>([]);
  const [measurements, setMeasurements] = useState<ChildMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ChildMeasurement | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form states
  const [childId, setChildId] = useState(initialChildId);
  const [examDate, setExamDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [headCirc, setHeadCirc] = useState("");
  const [armCirc, setArmCirc] = useState("");
  const [immunizationStatus, setImmunizationStatus] = useState(
    "Lengkap Sesuai Usia"
  );
  const [vitaminA, setVitaminA] = useState("Tidak");
  const [pmt, setPmt] = useState("Tidak");
  const [notes, setNotes] = useState("");

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [cList, mList] = await Promise.all([
        dataService.getChildren(user),
        dataService.getMeasurements(undefined, user),
      ]);
      setChildren(cList);
      setMeasurements(mList);
      if (!childId && cList.length > 0 && initialChildId) {
        setChildId(initialChildId);
      }
    } catch {
      toast.error("Gagal memuat data pemeriksaan balita.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const selectedChild = useMemo(
    () => children.find((c) => c.id === childId) ?? null,
    [children, childId]
  );

  // Live non-diagnostic WHO monitoring preview
  const liveIndicator = useMemo(() => {
    if (!selectedChild || !weight || !height) return null;
    const w = Number(weight);
    const h = Number(height);
    if (Number.isNaN(w) || Number.isNaN(h) || w <= 0 || h <= 20) return null;
    const ageMonths = calculateAgeInMonths(selectedChild.birth_date, examDate);
    return evaluateGrowthIndicator(ageMonths, selectedChild.gender, w, h);
  }, [selectedChild, weight, height, examDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId || !examDate || !weight || !height) {
      toast.error("Pilih balita dan isi tanggal, berat badan, serta tinggi badan.");
      return;
    }
    const w = Number(weight);
    const h = Number(height);
    if (w <= 0 || w > 100 || h < 25 || h > 200) {
      toast.error("Nilai berat badan atau tinggi badan tidak valid.");
      return;
    }

    setSubmitting(true);
    try {
      await dataService.createMeasurement(
        {
          child_id: childId,
          examination_date: examDate,
          weight: w,
          height: h,
          head_circumference: headCirc ? Number(headCirc) : null,
          arm_circumference: armCirc ? Number(armCirc) : null,
          immunization_status: immunizationStatus,
          vitamin_a: vitaminA,
          pmt,
          notes: notes.trim() || null,
          recorded_by: user?.id ?? null,
        },
        user?.id ?? null,
        selectedChild?.full_name
      );
      toast.success("Hasil pemeriksaan balita berhasil disimpan.");
      setWeight("");
      setHeight("");
      setHeadCirc("");
      setArmCirc("");
      setNotes("");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan pemeriksaan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMeasurements = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return measurements;
    return measurements.filter(
      (m) =>
        m.child?.full_name.toLowerCase().includes(q) ||
        (m.notes ?? "").toLowerCase().includes(q)
    );
  }, [measurements, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteMeasurement(deleteTarget.id, user?.id ?? null);
      toast.success("Catatan pemeriksaan berhasil dihapus.");
      setMeasurements((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      toast.error("Gagal menghapus catatan pemeriksaan.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Segmented Navigation */}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="default">
          <ClipboardPlus className="h-4 w-4" />
          Pemeriksaan Balita
        </Button>
        {isStaff && (
          <Button asChild size="sm" variant="outline">
            <Link href="/pemeriksaan-ibu-hamil">Pemeriksaan Ibu Hamil</Link>
          </Button>
        )}
        <Button asChild size="sm" variant="outline">
          <Link href={childId ? `/grafik-pertumbuhan?childId=${childId}` : "/grafik-pertumbuhan"}>
            <LineChart className="h-4 w-4" />
            Grafik Pertumbuhan WHO
          </Link>
        </Button>
      </div>

      {/* Form Input Pemeriksaan (Hanya Admin & Kader) */}
      {isStaff && (
        <Card>
          <CardHeader>
            <CardTitle>Form Pencatatan Pemeriksaan Balita</CardTitle>
            <CardDescription>
              Catat penimbangan berat badan, pengukuran tinggi badan, vitamin A, dan PMT
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="meas-child">Nama Balita *</Label>
                  <Select
                    id="meas-child"
                    value={childId}
                    onChange={(e) => setChildId(e.target.value)}
                    required
                  >
                    <option value="">-- Pilih Balita --</option>
                    {children.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} ({c.registration_number})
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-date">Tanggal Pemeriksaan *</Label>
                  <Input
                    id="meas-date"
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-weight">Berat Badan (kg) *</Label>
                  <Input
                    id="meas-weight"
                    type="number"
                    step="0.01"
                    min="1"
                    max="60"
                    placeholder="Contoh: 10.8"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-height">Tinggi / Panjang Badan (cm) *</Label>
                  <Input
                    id="meas-height"
                    type="number"
                    step="0.1"
                    min="30"
                    max="150"
                    placeholder="Contoh: 82.5"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-head">Lingkar Kepala (cm)</Label>
                  <Input
                    id="meas-head"
                    type="number"
                    step="0.1"
                    min="20"
                    max="65"
                    placeholder="Contoh: 47.2"
                    value={headCirc}
                    onChange={(e) => setHeadCirc(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-arm">Lingkar Lengan Atas / LILA (cm)</Label>
                  <Input
                    id="meas-arm"
                    type="number"
                    step="0.1"
                    min="5"
                    max="35"
                    placeholder="Contoh: 15.1"
                    value={armCirc}
                    onChange={(e) => setArmCirc(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-imm">Status Imunisasi</Label>
                  <Select
                    id="meas-imm"
                    value={immunizationStatus}
                    onChange={(e) => setImmunizationStatus(e.target.value)}
                  >
                    <option value="Lengkap Sesuai Usia">Lengkap Sesuai Usia</option>
                    <option value="Terjadwal Booster">Terjadwal Booster</option>
                    <option value="Belum Lengkap">Belum Lengkap</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="meas-vita">Pemberian Vitamin A</Label>
                  <Select
                    id="meas-vita"
                    value={vitaminA}
                    onChange={(e) => setVitaminA(e.target.value)}
                  >
                    <option value="Tidak">Tidak Diberikan</option>
                    <option value="Kapsul Biru">Kapsul Biru (6 - 11 Bulan)</option>
                    <option value="Kapsul Merah">Kapsul Merah (12 - 59 Bulan)</option>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="meas-pmt">Pemberian Makanan Tambahan (PMT)</Label>
                  <Select
                    id="meas-pmt"
                    value={pmt}
                    onChange={(e) => setPmt(e.target.value)}
                  >
                    <option value="Tidak">Tidak Diberikan</option>
                    <option value="PMT Lokal (Telur & Bubur Kacang Hijau)">
                      PMT Lokal (Telur & Bubur Kacang Hijau)
                    </option>
                    <option value="PMT Lokal (Puding Susu & Buah)">
                      PMT Lokal (Puding Susu & Buah)
                    </option>
                    <option value="Biskuit Balita">Biskuit Balita</option>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="meas-notes">Catatan Kader</Label>
                  <Textarea
                    id="meas-notes"
                    placeholder="Catatan kondisi anak, nafsu makan, atau anjuran tindak lanjut..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>

              {/* Indikator Pemantauan WHO Non-Diagnostik */}
              {liveIndicator && (
                <div
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs ${
                    liveIndicator.level === "perlu_perhatian"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-emerald-200 bg-emerald-50 text-emerald-900"
                  }`}
                >
                  {liveIndicator.level === "perlu_perhatian" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  )}
                  <div>
                    <p className="font-bold">
                      Pratinjau Indikator Referensi WHO (Non-Diagnostik)
                    </p>
                    <p className="mt-0.5">
                      {liveIndicator.weightLabel} • {liveIndicator.heightLabel}
                    </p>
                    <p className="mt-1 opacity-90">{liveIndicator.advisoryMessage}</p>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    "Simpan Pemeriksaan"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Riwayat Pemeriksaan */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Riwayat Pemeriksaan Balita</CardTitle>
            <CardDescription>
              Rekap seluruh hasil penimbangan dan pengukuran terbaru
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari nama balita..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
          ) : filteredMeasurements.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Belum ada riwayat pemeriksaan"
              description="Data pemeriksaan yang disimpan akan tampil secara kronologis di sini."
            />
          ) : (
            <div className="space-y-3">
              {filteredMeasurements.map((m) => {
                const indicator =
                  m.child &&
                  evaluateGrowthIndicator(
                    calculateAgeInMonths(m.child.birth_date, m.examination_date),
                    m.child.gender,
                    Number(m.weight),
                    Number(m.height)
                  );
                return (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <Link
                          href={m.child ? `/balita/${m.child.id}` : "#"}
                          className="text-sm font-bold text-slate-900 hover:text-emerald-700"
                        >
                          {m.child?.full_name || "Balita"}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {formatDateId(m.examination_date)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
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
                              ? "Perlu Konsultasi Nakes"
                              : "Sesuai Kurva WHO"}
                          </Badge>
                        )}
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(m)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            aria-label="Hapus catatan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                      <div className="rounded-xl bg-white px-3 py-2 border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">
                          Berat Badan
                        </span>
                        <span className="font-bold text-slate-900">
                          {m.weight} kg
                        </span>
                      </div>
                      <div className="rounded-xl bg-white px-3 py-2 border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">
                          Tinggi Badan
                        </span>
                        <span className="font-bold text-slate-900">
                          {m.height} cm
                        </span>
                      </div>
                      <div className="rounded-xl bg-white px-3 py-2 border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">
                          Vitamin A
                        </span>
                        <span className="font-semibold text-slate-800">
                          {m.vitamin_a}
                        </span>
                      </div>
                      <div className="rounded-xl bg-white px-3 py-2 border border-slate-100">
                        <span className="text-slate-400 block text-[10px]">
                          PMT
                        </span>
                        <span className="font-semibold text-slate-800 truncate block">
                          {m.pmt}
                        </span>
                      </div>
                    </div>

                    {m.notes && (
                      <p className="mt-2.5 text-xs text-slate-600">
                        Catatan: {m.notes}
                      </p>
                    )}
                    {indicator?.level === "perlu_perhatian" && (
                      <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800 border border-amber-200">
                        {indicator.advisoryMessage}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Catatan Pemeriksaan?"
        description="Catatan pemeriksaan balita yang dipilih akan dihapus permanen."
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function PemeriksaanPage() {
  return (
    <AppShell
      title="Pemeriksaan Balita"
      subtitle="Pencatatan penimbangan, pengukuran, imunisasi, vitamin A, dan PMT"
      allowedRoles={["admin", "kader"]}
    >
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white" />}>
        <PemeriksaanContent />
      </Suspense>
    </AppShell>
  );
}
