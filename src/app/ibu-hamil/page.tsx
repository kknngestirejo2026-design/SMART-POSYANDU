"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarCheck,
  Edit3,
  HeartPulse,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  calculateGestationalWeeks,
  calculateHplFromHpht,
  formatDateId,
  maskNik,
} from "@/lib/utils";
import type {
  PregnancyCheckup,
  PregnancyStatus,
  PregnantMother,
} from "@/types/database";

const STATUS_BADGE: Record<
  PregnancyStatus,
  { label: string; variant: "default" | "warning" | "secondary" | "outline" }
> = {
  aktif: { label: "Kehamilan Aktif", variant: "default" },
  risiko_tinggi: { label: "Perlu Pantau Khusus", variant: "warning" },
  melahirkan: { label: "Sudah Melahirkan", variant: "secondary" },
  selesai: { label: "Selesai", variant: "outline" },
};

export default function IbuHamilPage() {
  const { user } = useAuth();
  const [mothers, setMothers] = useState<PregnantMother[]>([]);
  const [checkups, setCheckups] = useState<PregnancyCheckup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal Form state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PregnantMother | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [fullName, setFullName] = useState("");
  const [nik, setNik] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("Dukuh Gatak 2, Kel. Ngestirejo");
  const [hpht, setHpht] = useState("");
  const [hpl, setHpl] = useState("");
  const [status, setStatus] = useState<PregnancyStatus>("aktif");

  // Detail modal
  const [detailMother, setDetailMother] = useState<PregnantMother | null>(null);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<PregnantMother | null>(null);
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
    } catch {
      toast.error("Gagal memuat data ibu hamil.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setFullName("");
    setNik("");
    setBirthDate("");
    setPhone("");
    setAddress("Dukuh Gatak 2, Kel. Ngestirejo, Tanjungsari");
    setHpht("");
    setHpl("");
    setStatus("aktif");
    setFormOpen(true);
  };

  const openEditModal = (m: PregnantMother) => {
    setEditing(m);
    setFullName(m.full_name);
    setNik(m.nik ?? "");
    setBirthDate(m.birth_date);
    setPhone(m.phone ?? "");
    setAddress(m.address);
    setHpht(m.hpht);
    setHpl(m.estimated_delivery_date);
    setStatus(m.pregnancy_status);
    setFormOpen(true);
  };

  const handleHphtChange = (val: string) => {
    setHpht(val);
    const autoHpl = calculateHplFromHpht(val);
    if (autoHpl) setHpl(autoHpl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !birthDate || !hpht || !hpl || !address.trim()) {
      toast.error("Lengkapi seluruh kolom wajib bertanda *.");
      return;
    }
    const cleanNik = nik.trim();
    if (cleanNik && !/^\d{16}$/.test(cleanNik)) {
      toast.error("NIK harus 16 digit angka jika diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        nik: cleanNik || null,
        birth_date: birthDate,
        phone: phone.trim() || null,
        address: address.trim(),
        user_id: editing?.user_id ?? null,
        hpht,
        estimated_delivery_date: hpl,
        pregnancy_status: status,
      };
      if (editing) {
        await dataService.updatePregnantMother(
          editing.id,
          payload,
          user?.id ?? null
        );
        toast.success("Data ibu hamil berhasil diperbarui.");
      } else {
        await dataService.createPregnantMother(payload, user?.id ?? null);
        toast.success("Data ibu hamil baru berhasil ditambahkan.");
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan data ibu hamil."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deletePregnantMother(
        deleteTarget.id,
        user?.id ?? null,
        deleteTarget.full_name
      );
      toast.success("Data ibu hamil berhasil dihapus.");
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error("Gagal menghapus data ibu hamil.");
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    return mothers.filter((m) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !m.full_name.toLowerCase().includes(q) &&
        !m.address.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== "all" && m.pregnancy_status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [mothers, search, statusFilter]);

  return (
    <AppShell
      title="Data Ibu Hamil"
      subtitle="Pemantauan kehamilan, HPHT, HPL, dan jadwal kontrol ibu hamil"
      allowedRoles={["admin", "kader"]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button size="sm" variant="default">
              Data Ibu Hamil
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link href="/pemeriksaan-ibu-hamil">Pemeriksaan Ibu Hamil</Link>
            </Button>
          </div>
          <Button onClick={openCreateModal} size="sm">
            <Plus className="h-4 w-4" />
            Tambah Ibu Hamil
          </Button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari nama ibu hamil atau alamat..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="sm:w-52"
          >
            <option value="all">Semua Status</option>
            <option value="aktif">Kehamilan Aktif</option>
            <option value="risiko_tinggi">Perlu Pantau Khusus</option>
            <option value="melahirkan">Sudah Melahirkan</option>
            <option value="selesai">Selesai</option>
          </Select>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-32 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={HeartPulse}
            title="Data ibu hamil tidak ditemukan"
            description="Tambahkan data ibu hamil untuk memantau usia kehamilan, HPL, dan jadwal kontrol."
            action={
              <Button size="sm" onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                Tambah Ibu Hamil
              </Button>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {filtered.map((m) => {
              const motherCheckups = checkups.filter((c) => c.mother_id === m.id);
              const latest = motherCheckups[0];
              const badge = STATUS_BADGE[m.pregnancy_status];
              const weeks = calculateGestationalWeeks(m.hpht);

              return (
                <Card key={m.id} className="hover:border-emerald-200 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {m.full_name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          NIK: {maskNik(m.nik)} • Usia Hamil: ~{weeks} minggu
                        </p>
                      </div>
                      <Badge variant={badge.variant} className="text-[10px] shrink-0">
                        {badge.label}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">
                          HPHT
                        </span>
                        <span className="font-semibold text-slate-800">
                          {formatDateId(m.hpht)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">
                          Perkiraan Lahir (HPL)
                        </span>
                        <span className="font-bold text-emerald-700">
                          {formatDateId(m.estimated_delivery_date)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{m.address}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>{m.phone || "-"}</span>
                      </p>
                      {latest?.next_checkup_date && (
                        <p className="flex items-center gap-1.5 text-sky-700 font-medium">
                          <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
                          Kontrol berikutnya: {formatDateId(latest.next_checkup_date)}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailMother(m)}
                      >
                        <Activity className="h-3.5 w-3.5" />
                        Riwayat ({motherCheckups.length})
                      </Button>
                      <div className="flex items-center gap-1.5">
                        <Button asChild size="sm" variant="secondary">
                          <Link href={`/pemeriksaan-ibu-hamil?motherId=${m.id}`}>
                            Periksa
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(m)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:bg-red-50"
                          onClick={() => setDeleteTarget(m)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Data Ibu Hamil" : "Tambah Data Ibu Hamil"}
            </DialogTitle>
            <DialogDescription>
              HPL akan dihitung otomatis berdasarkan HPHT (dapat disesuaikan manual).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="m-name">Nama Lengkap Ibu *</Label>
              <Input
                id="m-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="m-nik">NIK (Opsional, 16 digit)</Label>
                <Input
                  id="m-nik"
                  inputMode="numeric"
                  maxLength={16}
                  value={nik}
                  onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="m-dob">Tanggal Lahir *</Label>
                <Input
                  id="m-dob"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="m-hpht">HPHT *</Label>
                <Input
                  id="m-hpht"
                  type="date"
                  value={hpht}
                  onChange={(e) => handleHphtChange(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="m-hpl">Perkiraan Lahir (HPL) *</Label>
                <Input
                  id="m-hpl"
                  type="date"
                  value={hpl}
                  onChange={(e) => setHpl(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="m-phone">Nomor Telepon</Label>
                <Input
                  id="m-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="m-status">Status Kehamilan</Label>
                <Select
                  id="m-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PregnancyStatus)}
                >
                  <option value="aktif">Kehamilan Aktif</option>
                  <option value="risiko_tinggi">Perlu Pantau Khusus</option>
                  <option value="melahirkan">Sudah Melahirkan</option>
                  <option value="selesai">Selesai</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="m-addr">Alamat Lengkap *</Label>
              <Textarea
                id="m-addr"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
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
                  "Simpan"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Riwayat Pemeriksaan Modal */}
      <Dialog
        open={Boolean(detailMother)}
        onOpenChange={(open) => !open && setDetailMother(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{detailMother?.full_name}</DialogTitle>
            <DialogDescription>
              Riwayat pemeriksaan kehamilan dan jadwal kontrol berikutnya
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-2.5">
            {checkups
              .filter((c) => c.mother_id === detailMother?.id)
              .map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-slate-800">
                    <span>{formatDateId(c.examination_date)}</span>
                    <Badge variant="secondary">Usia {c.gestational_age} mgg</Badge>
                  </div>
                  <p className="mt-1.5 text-slate-700">
                    Tekanan Darah: <strong>{c.blood_pressure} mmHg</strong> •
                    Berat: <strong>{c.weight} kg</strong>
                  </p>
                  {c.next_checkup_date && (
                    <p className="mt-1 text-sky-700 font-medium">
                      Kontrol berikutnya: {formatDateId(c.next_checkup_date)}
                    </p>
                  )}
                  {c.notes && (
                    <p className="mt-1 text-slate-600">Catatan: {c.notes}</p>
                  )}
                </div>
              ))}
            {checkups.filter((c) => c.mother_id === detailMother?.id).length ===
              0 && (
              <p className="py-6 text-center text-xs text-slate-400">
                Belum ada riwayat pemeriksaan untuk ibu hamil ini.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Data Ibu Hamil?"
        description={`Data "${deleteTarget?.full_name}" beserta riwayat pemeriksaannya akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
