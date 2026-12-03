"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Syringe,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import { formatDateId } from "@/lib/utils";
import type { Child, Immunization, ImmunizationStatus } from "@/types/database";

const COMMON_VACCINES = [
  "Hepatitis B (HB-0)",
  "BCG",
  "Polio Tetes 1",
  "Polio Tetes 2",
  "Polio Tetes 3",
  "Polio Tetes 4",
  "Polio IPV",
  "DPT-HB-Hib 1",
  "DPT-HB-Hib 2",
  "DPT-HB-Hib 3",
  "DPT-HB-Hib Booster",
  "PCV 1",
  "PCV 2",
  "PCV 3",
  "Campak-Rubella (MR) 1",
  "Campak-Rubella (MR) Lanjutan",
];

function ImunisasiContent() {
  const { user, isStaff } = useAuth();
  const searchParams = useSearchParams();
  const initialChildId = searchParams.get("childId") ?? "all";

  const [children, setChildren] = useState<Child[]>([]);
  const [immunizations, setImmunizations] = useState<Immunization[]>([]);
  const [loading, setLoading] = useState(true);

  const [childFilter, setChildFilter] = useState(initialChildId);
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal Form
  const [openModal, setOpenModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [childId, setChildId] = useState(
    initialChildId !== "all" ? initialChildId : ""
  );
  const [vaccineName, setVaccineName] = useState(COMMON_VACCINES[0]);
  const [customVaccine, setCustomVaccine] = useState("");
  const [adminDate, setAdminDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [nextSchedule, setNextSchedule] = useState("");
  const [status, setStatus] = useState<ImmunizationStatus>("selesai");
  const [notes, setNotes] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<Immunization | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [cList, iList] = await Promise.all([
        dataService.getChildren(user),
        dataService.getImmunizations(undefined, user),
      ]);
      setChildren(cList);
      setImmunizations(iList);
      if (!childId && cList.length > 0) {
        setChildId(cList[0].id);
      }
    } catch {
      toast.error("Gagal memuat data imunisasi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filtered = useMemo(() => {
    return immunizations.filter((i) => {
      if (childFilter !== "all" && i.child_id !== childFilter) return false;
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      return true;
    });
  }, [immunizations, childFilter, statusFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalVaccine =
      vaccineName === "__custom__" ? customVaccine.trim() : vaccineName;
    if (!childId || !finalVaccine) {
      toast.error("Pilih balita dan jenis imunisasi.");
      return;
    }

    setSubmitting(true);
    try {
      const selectedChild = children.find((c) => c.id === childId);
      await dataService.createImmunization(
        {
          child_id: childId,
          vaccine_name: finalVaccine,
          administration_date: status === "selesai" ? adminDate || null : null,
          next_schedule: nextSchedule || null,
          status,
          notes: notes.trim() || null,
          recorded_by: user?.id ?? null,
        },
        user?.id ?? null,
        selectedChild?.full_name
      );
      toast.success("Catatan imunisasi berhasil disimpan.");
      setOpenModal(false);
      setNotes("");
      setNextSchedule("");
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan imunisasi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const markCompleted = async (item: Immunization) => {
    try {
      await dataService.updateImmunization(
        item.id,
        {
          status: "selesai",
          administration_date: new Date().toISOString().split("T")[0],
        },
        user?.id ?? null
      );
      toast.success(`Imunisasi ${item.vaccine_name} ditandai selesai.`);
      await loadData();
    } catch {
      toast.error("Gagal memperbarui status imunisasi.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteImmunization(deleteTarget.id, user?.id ?? null);
      toast.success("Data imunisasi berhasil dihapus.");
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error("Gagal menghapus data imunisasi.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Select
            value={childFilter}
            onChange={(e) => setChildFilter(e.target.value)}
            className="sm:w-56"
          >
            <option value="all">Semua Balita</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name}
              </option>
            ))}
          </Select>

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sm:w-44"
          >
            <option value="all">Semua Status</option>
            <option value="selesai">Selesai</option>
            <option value="terjadwal">Terjadwal</option>
            <option value="tertunda">Tertunda</option>
          </Select>
        </div>

        {isStaff && (
          <Button size="sm" onClick={() => setOpenModal(true)}>
            <Plus className="h-4 w-4" />
            Catat Imunisasi
          </Button>
        )}
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Timeline Riwayat Imunisasi Balita</CardTitle>
          <CardDescription>
            Urutan kronologis pemberian vaksin dan jadwal imunisasi berikutnya
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Syringe}
              title="Belum ada data imunisasi"
              description="Catatan pemberian imunisasi balita akan ditampilkan dalam bentuk timeline di sini."
            />
          ) : (
            <div className="relative space-y-5 pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {filtered.map((item) => {
                const isDone = item.status === "selesai";
                const isScheduled = item.status === "terjadwal";
                return (
                  <div key={item.id} className="relative">
                    <span
                      className={`absolute -left-[22px] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white shadow-xs ${
                        isDone
                          ? "bg-emerald-600 text-white"
                          : isScheduled
                          ? "bg-sky-500 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                    </span>

                    <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              {item.vaccine_name}
                            </h3>
                            <Badge
                              variant={
                                isDone
                                  ? "default"
                                  : isScheduled
                                  ? "secondary"
                                  : "warning"
                              }
                            >
                              {item.status === "selesai"
                                ? "Selesai"
                                : item.status === "terjadwal"
                                ? "Terjadwal"
                                : "Tertunda"}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs font-semibold text-emerald-700">
                            {item.child?.full_name || "Balita"}
                          </p>
                        </div>

                        {isStaff && (
                          <div className="flex items-center gap-1">
                            {!isDone && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px]"
                                onClick={() => markCompleted(item)}
                              >
                                Tandai Selesai
                              </Button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                              aria-label="Hapus imunisasi"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                        {item.administration_date && (
                          <span>
                            Tanggal Pemberian:{" "}
                            <strong>{formatDateId(item.administration_date)}</strong>
                          </span>
                        )}
                        {item.next_schedule && (
                          <span className="inline-flex items-center gap-1 text-sky-700">
                            <CalendarClock className="h-3.5 w-3.5" />
                            Jadwal Berikutnya:{" "}
                            <strong>{formatDateId(item.next_schedule)}</strong>
                          </span>
                        )}
                      </div>

                      {item.notes && (
                        <p className="mt-1.5 text-xs text-slate-500">
                          Catatan: {item.notes}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Immunization Modal */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Catat Imunisasi Balita</DialogTitle>
            <DialogDescription>
              Simpan riwayat pemberian vaksin atau jadwal imunisasi selanjutnya
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="imm-child">Nama Balita *</Label>
              <Select
                id="imm-child"
                value={childId}
                onChange={(e) => setChildId(e.target.value)}
                required
              >
                <option value="">-- Pilih Balita --</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="imm-vaccine">Jenis Imunisasi *</Label>
              <Select
                id="imm-vaccine"
                value={vaccineName}
                onChange={(e) => setVaccineName(e.target.value)}
              >
                {COMMON_VACCINES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
                <option value="__custom__">+ Lainnya (Ketik Manual)</option>
              </Select>
            </div>

            {vaccineName === "__custom__" && (
              <div className="space-y-1">
                <Label htmlFor="imm-custom">Nama Vaksin Lainnya *</Label>
                <Input
                  id="imm-custom"
                  placeholder="Contoh: Rotavirus 1"
                  value={customVaccine}
                  onChange={(e) => setCustomVaccine(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="imm-status">Status Pemberian</Label>
                <Select
                  id="imm-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ImmunizationStatus)}
                >
                  <option value="selesai">Sudah Diberikan</option>
                  <option value="terjadwal">Terjadwal</option>
                  <option value="tertunda">Tertunda</option>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="imm-date">Tanggal Pemberian</Label>
                <Input
                  id="imm-date"
                  type="date"
                  value={adminDate}
                  onChange={(e) => setAdminDate(e.target.value)}
                  disabled={status !== "selesai"}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="imm-next">Jadwal Imunisasi Berikutnya</Label>
              <Input
                id="imm-next"
                type="date"
                value={nextSchedule}
                onChange={(e) => setNextSchedule(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="imm-notes">Catatan</Label>
              <Textarea
                id="imm-notes"
                placeholder="Catatan kader, nomor batch, atau reaksi KIPI..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpenModal(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Imunisasi"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Data Imunisasi?"
        description={`Catatan imunisasi "${deleteTarget?.vaccine_name}" akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function ImunisasiPage() {
  return (
    <AppShell
      title="Manajemen Imunisasi"
      subtitle="Pencatatan dan timeline riwayat imunisasi balita"
    >
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white" />}>
        <ImunisasiContent />
      </Suspense>
    </AppShell>
  );
}
