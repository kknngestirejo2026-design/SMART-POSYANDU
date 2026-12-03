"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Baby,
  ClipboardPlus,
  Edit3,
  Eye,
  EyeOff,
  LineChart,
  MapPin,
  Phone,
  Syringe,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ChildForm } from "@/components/children/child-form";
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
import { dataService } from "@/lib/data-service";
import {
  calculateAgeInMonths,
  formatAgeLabel,
  formatDateId,
  maskNik,
} from "@/lib/utils";
import { evaluateGrowthIndicator } from "@/lib/who-standards";
import type { Child, ChildMeasurement, Immunization } from "@/types/database";

export default function ChildDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isStaff } = useAuth();

  const [child, setChild] = useState<Child | null>(null);
  const [measurements, setMeasurements] = useState<ChildMeasurement[]>([]);
  const [immunizations, setImmunizations] = useState<Immunization[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showFullNik, setShowFullNik] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDetail = async () => {
    if (!id || !user) return;
    setLoading(true);
    try {
      const [c, meas, imm] = await Promise.all([
        dataService.getChildById(id),
        dataService.getMeasurements(id, user),
        dataService.getImmunizations(id, user),
      ]);
      setChild(c);
      setMeasurements(meas);
      setImmunizations(imm);
    } catch {
      toast.error("Gagal memuat detail balita.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  const handleDelete = async () => {
    if (!child) return;
    setDeleting(true);
    try {
      await dataService.deleteChild(child.id, user?.id ?? null, child.full_name);
      toast.success("Data balita berhasil dihapus.");
      router.push("/balita");
    } catch {
      toast.error("Gagal menghapus data balita.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <AppShell title="Detail Balita">
        <div className="h-48 animate-pulse rounded-2xl bg-white border border-slate-100" />
      </AppShell>
    );
  }

  if (!child) {
    return (
      <AppShell title="Detail Balita">
        <EmptyState
          icon={Baby}
          title="Data balita tidak ditemukan"
          description="Balita tidak ditemukan atau Anda tidak memiliki izin untuk mengakses data ini."
          action={
            <Button asChild size="sm">
              <Link href="/balita">Kembali ke Daftar Balita</Link>
            </Button>
          }
        />
      </AppShell>
    );
  }

  const latestMeas = measurements[0];
  const latestIndicator = latestMeas
    ? evaluateGrowthIndicator(
        calculateAgeInMonths(child.birth_date, latestMeas.examination_date),
        child.gender,
        Number(latestMeas.weight),
        Number(latestMeas.height)
      )
    : null;

  return (
    <AppShell
      title={editing ? "Edit Data Balita" : child.full_name}
      subtitle={`No. Registrasi: ${child.registration_number}`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/balita">
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href={`/grafik-pertumbuhan?childId=${child.id}`}>
                <LineChart className="h-4 w-4" />
                Grafik Pertumbuhan
              </Link>
            </Button>
            {isStaff && !editing && (
              <>
                <Button asChild size="sm">
                  <Link href={`/pemeriksaan?childId=${child.id}`}>
                    <ClipboardPlus className="h-4 w-4" />
                    Periksa
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  <Edit3 className="h-4 w-4" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>

        {editing ? (
          <ChildForm
            initialData={child}
            onSaved={(updated) => {
              setChild(updated);
              setEditing(false);
            }}
            cancelHref={`/balita/${child.id}`}
          />
        ) : (
          <>
            {/* Profile Summary Card */}
            <Card>
              <CardContent className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 text-2xl font-extrabold text-emerald-700 border border-emerald-100">
                    {child.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={child.photo_url}
                        alt={child.full_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      child.full_name.replace("[DEMO] ", "").charAt(0)
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={child.is_active ? "default" : "outline"}>
                        {child.is_active ? "Peserta Aktif" : "Nonaktif"}
                      </Badge>
                      <Badge variant="secondary">
                        {child.gender === "L" ? "Laki-laki" : "Perempuan"}
                      </Badge>
                      <Badge variant="outline">
                        Usia {formatAgeLabel(child.birth_date)}
                      </Badge>
                    </div>

                    <div className="grid gap-2 pt-1 text-xs sm:grid-cols-2 sm:text-sm">
                      <div>
                        <span className="text-slate-400">Tempat, Tgl Lahir:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {child.birth_place}, {formatDateId(child.birth_date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">NIK:</span>
                        <span className="font-mono font-semibold text-slate-800">
                          {isStaff && showFullNik
                            ? child.nik || "Belum diisi"
                            : maskNik(child.nik)}
                        </span>
                        {isStaff && child.nik && (
                          <button
                            type="button"
                            onClick={() => setShowFullNik(!showFullNik)}
                            className="text-emerald-600 hover:text-emerald-700"
                            title="Tampilkan / Sembunyikan NIK"
                          >
                            {showFullNik ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                      <div>
                        <span className="text-slate-400">Nama Ibu:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {child.mother_name}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Nama Ayah:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {child.father_name || "-"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-slate-700">
                          {child.parent_phone || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Tgl Daftar:</span>{" "}
                        <span className="font-semibold text-slate-800">
                          {formatDateId(child.registration_date)}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5 sm:col-span-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="text-slate-700">{child.address}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Latest WHO Advisory */}
            {latestIndicator && (
              <div
                className={`rounded-2xl border p-4 text-xs sm:text-sm ${
                  latestIndicator.level === "perlu_perhatian"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-emerald-200 bg-emerald-50 text-emerald-900"
                }`}
              >
                <p className="font-bold">
                  Indikator Pemantauan Terbaru ({formatDateId(latestMeas.examination_date)})
                </p>
                <p className="mt-1">
                  • {latestIndicator.weightLabel} • {latestIndicator.heightLabel}
                </p>
                <p className="mt-1 text-xs opacity-90">
                  {latestIndicator.advisoryMessage}
                </p>
              </div>
            )}

            {/* Riwayat Pemeriksaan */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-600" />
                    Riwayat Pemeriksaan Balita
                  </CardTitle>
                  <CardDescription>
                    Catatan berat badan, tinggi badan, vitamin A, dan PMT
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                {measurements.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Belum ada riwayat pemeriksaan tercatat.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {measurements.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {formatDateId(m.examination_date)}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {m.vitamin_a !== "Tidak" && (
                              <Badge variant="secondary" className="text-[10px]">
                                Vit A: {m.vitamin_a}
                              </Badge>
                            )}
                            {m.pmt !== "Tidak" && (
                              <Badge variant="default" className="text-[10px]">
                                PMT: {m.pmt}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                          <div>
                            <span className="text-slate-400">Berat:</span>{" "}
                            <span className="font-bold text-slate-800">
                              {m.weight} kg
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">Tinggi:</span>{" "}
                            <span className="font-bold text-slate-800">
                              {m.height} cm
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">L. Kepala:</span>{" "}
                            <span className="font-semibold text-slate-700">
                              {m.head_circumference ? `${m.head_circumference} cm` : "-"}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400">LILA:</span>{" "}
                            <span className="font-semibold text-slate-700">
                              {m.arm_circumference ? `${m.arm_circumference} cm` : "-"}
                            </span>
                          </div>
                        </div>
                        {m.notes && (
                          <p className="mt-2 text-xs text-slate-600">
                            Catatan: {m.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Riwayat Imunisasi */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Syringe className="h-4 w-4 text-sky-600" />
                    Riwayat Imunisasi
                  </CardTitle>
                  <CardDescription>
                    Daftar imunisasi yang sudah diberikan dan terjadwal
                  </CardDescription>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/imunisasi?childId=${child.id}`}>Kelola</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {immunizations.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">
                    Belum ada catatan imunisasi.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {immunizations.map((imm) => (
                      <div
                        key={imm.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {imm.vaccine_name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {imm.administration_date
                              ? `Diberikan: ${formatDateId(imm.administration_date)}`
                              : imm.next_schedule
                              ? `Jadwal: ${formatDateId(imm.next_schedule)}`
                              : "-"}
                          </p>
                        </div>
                        <Badge
                          variant={
                            imm.status === "selesai"
                              ? "default"
                              : imm.status === "terjadwal"
                              ? "secondary"
                              : "warning"
                          }
                        >
                          {imm.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Hapus Data Balita?"
        description={`Data "${child.full_name}" beserta seluruh riwayat pemeriksaan dan imunisasinya akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
