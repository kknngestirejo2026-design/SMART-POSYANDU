"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  AlertCircle,
  CalendarCheck,
  Loader2,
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
import { calculateGestationalWeeks, formatDateId } from "@/lib/utils";
import type { PregnancyCheckup, PregnantMother } from "@/types/database";

function isHighBloodPressure(bp: string): boolean {
  const match = bp.trim().match(/^(\d{2,3})\s*\/\s*(\d{2,3})$/);
  if (!match) return false;
  const sys = Number(match[1]);
  const dia = Number(match[2]);
  return sys >= 140 || dia >= 90;
}

function PemeriksaanIbuHamilContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialMotherId = searchParams.get("motherId") ?? "";

  const [mothers, setMothers] = useState<PregnantMother[]>([]);
  const [checkups, setCheckups] = useState<PregnancyCheckup[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [motherId, setMotherId] = useState(initialMotherId);
  const [examDate, setExamDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [gestationalAge, setGestationalAge] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");
  const [weight, setWeight] = useState("");
  const [nextCheckupDate, setNextCheckupDate] = useState("");
  const [notes, setNotes] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<PregnancyCheckup | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mList, cList] = await Promise.all([
        dataService.getPregnantMothers(),
        dataService.getPregnancyCheckups(),
      ]);
      setMothers(mList);
      setCheckups(cList);
      if (initialMotherId) {
        const found = mList.find((m) => m.id === initialMotherId);
        if (found) {
          setMotherId(found.id);
          setGestationalAge(String(calculateGestationalWeeks(found.hpht)));
        }
      }
    } catch {
      toast.error("Gagal memuat data pemeriksaan ibu hamil.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMotherSelect = (id: string) => {
    setMotherId(id);
    const found = mothers.find((m) => m.id === id);
    if (found) {
      setGestationalAge(String(calculateGestationalWeeks(found.hpht)));
    }
  };

  const selectedMother = useMemo(
    () => mothers.find((m) => m.id === motherId) ?? null,
    [mothers, motherId]
  );

  const bpWarning = useMemo(
    () => isHighBloodPressure(bloodPressure),
    [bloodPressure]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motherId || !examDate || !gestationalAge || !bloodPressure || !weight) {
      toast.error("Mohon lengkapi seluruh kolom wajib bertanda *.");
      return;
    }

    setSubmitting(true);
    try {
      await dataService.createPregnancyCheckup(
        {
          mother_id: motherId,
          examination_date: examDate,
          gestational_age: Number(gestationalAge),
          blood_pressure: bloodPressure.trim(),
          weight: Number(weight),
          next_checkup_date: nextCheckupDate || null,
          notes: notes.trim() || null,
          recorded_by: user?.id ?? null,
        },
        user?.id ?? null,
        selectedMother?.full_name
      );
      toast.success("Pemeriksaan ibu hamil berhasil disimpan.");
      setBloodPressure("");
      setWeight("");
      setNextCheckupDate("");
      setNotes("");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pemeriksaan ibu hamil."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deletePregnancyCheckup(
        deleteTarget.id,
        user?.id ?? null
      );
      toast.success("Riwayat pemeriksaan ibu hamil berhasil dihapus.");
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error("Gagal menghapus catatan pemeriksaan.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href="/ibu-hamil">Data Ibu Hamil</Link>
        </Button>
        <Button size="sm" variant="default">
          Pemeriksaan Ibu Hamil
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/pemeriksaan">Pemeriksaan Balita</Link>
        </Button>
      </div>

      {/* Form Pemeriksaan */}
      <Card>
        <CardHeader>
          <CardTitle>Form Pemeriksaan Ibu Hamil</CardTitle>
          <CardDescription>
            Catat usia kehamilan, tekanan darah, berat badan, dan jadwal kontrol berikutnya
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pc-mother">Nama Ibu Hamil *</Label>
                <Select
                  id="pc-mother"
                  value={motherId}
                  onChange={(e) => handleMotherSelect(e.target.value)}
                  required
                >
                  <option value="">-- Pilih Ibu Hamil --</option>
                  {mothers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pc-date">Tanggal Pemeriksaan *</Label>
                <Input
                  id="pc-date"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pc-weeks">Usia Kehamilan (Minggu) *</Label>
                <Input
                  id="pc-weeks"
                  type="number"
                  min={1}
                  max={45}
                  placeholder="Contoh: 24"
                  value={gestationalAge}
                  onChange={(e) => setGestationalAge(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pc-bp">Tekanan Darah (mmHg) *</Label>
                <Input
                  id="pc-bp"
                  placeholder="Contoh: 120/80"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pc-weight">Berat Badan (kg) *</Label>
                <Input
                  id="pc-weight"
                  type="number"
                  step="0.1"
                  min={25}
                  max={180}
                  placeholder="Contoh: 60.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pc-next">Jadwal Kontrol Berikutnya</Label>
                <Input
                  id="pc-next"
                  type="date"
                  value={nextCheckupDate}
                  onChange={(e) => setNextCheckupDate(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pc-notes">Catatan Pemeriksaan</Label>
                <Textarea
                  id="pc-notes"
                  placeholder="Keluhan ibu, pemberian TTD, anjuran bidan desa..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {bpWarning && (
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p>
                  Tekanan darah tercatat ≥ 140/90 mmHg. Anjurkan ibu untuk segera
                  berkonsultasi dengan bidan desa atau tenaga kesehatan di Puskesmas
                  Tanjungsari.
                </p>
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
                  "Simpan Pemeriksaan Ibu Hamil"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Riwayat Pemeriksaan */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pemeriksaan Ibu Hamil</CardTitle>
          <CardDescription>
            Catatan pemeriksaan kehamilan dan jadwal kontrol terdekat
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
          ) : checkups.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Belum ada catatan pemeriksaan ibu hamil"
              description="Gunakan formulir di atas untuk mencatat hasil pemeriksaan ibu hamil."
            />
          ) : (
            <div className="space-y-3">
              {checkups.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {c.mother?.full_name || "Ibu Hamil"}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {formatDateId(c.examination_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="secondary">
                        Usia {c.gestational_age} minggu
                      </Badge>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                        aria-label="Hapus catatan"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-3 text-xs">
                    <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-100">
                      TD: <strong>{c.blood_pressure} mmHg</strong>
                    </span>
                    <span className="rounded-lg bg-white px-2.5 py-1 border border-slate-100">
                      BB: <strong>{c.weight} kg</strong>
                    </span>
                    {c.next_checkup_date && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-sky-800 border border-sky-100">
                        <CalendarCheck className="h-3.5 w-3.5" />
                        Kontrol: {formatDateId(c.next_checkup_date)}
                      </span>
                    )}
                  </div>
                  {c.notes && (
                    <p className="mt-2 text-xs text-slate-600">
                      Catatan: {c.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Catatan Pemeriksaan?"
        description="Catatan pemeriksaan ibu hamil yang dipilih akan dihapus permanen."
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function PemeriksaanIbuHamilPage() {
  return (
    <AppShell
      title="Pemeriksaan Ibu Hamil"
      subtitle="Pencatatan tekanan darah, berat badan, usia kehamilan, dan kontrol"
      allowedRoles={["admin", "kader"]}
    >
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white" />}>
        <PemeriksaanIbuHamilContent />
      </Suspense>
    </AppShell>
  );
}
