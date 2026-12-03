"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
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
import type { PosyanduSchedule, ScheduleStatus } from "@/types/database";

const STATUS_MAP: Record<
  ScheduleStatus,
  { label: string; variant: "default" | "secondary" | "warning" | "destructive" }
> = {
  terjadwal: { label: "Terjadwal", variant: "secondary" },
  berlangsung: { label: "Berlangsung", variant: "warning" },
  selesai: { label: "Selesai", variant: "default" },
  dibatalkan: { label: "Dibatalkan", variant: "destructive" },
};

const DAYS_HEADER = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export default function JadwalPosyanduPage() {
  const { user, isStaff } = useAuth();
  const [schedules, setSchedules] = useState<PosyanduSchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PosyanduSchedule | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("08:30 - 11:30 WIB");
  const [location, setLocation] = useState(
    "Balai Dukuh Gatak 2, Kelurahan Ngestirejo"
  );
  const [officerName, setOfficerName] = useState(
    "Kader Posyandu & Bidan Desa Ngestirejo"
  );
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ScheduleStatus>("terjadwal");

  const [deleteTarget, setDeleteTarget] = useState<PosyanduSchedule | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const list = await dataService.getSchedules();
      setSchedules(list);
    } catch {
      toast.error("Gagal memuat jadwal Posyandu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setTitle("");
    setEventDate(new Date().toISOString().split("T")[0]);
    setEventTime("08:30 - 11:30 WIB");
    setLocation("Balai Dukuh Gatak 2, Kelurahan Ngestirejo");
    setOfficerName("Kader Posyandu & Bidan Desa Ngestirejo");
    setDescription("");
    setStatus("terjadwal");
    setFormOpen(true);
  };

  const openEditModal = (s: PosyanduSchedule) => {
    setEditing(s);
    setTitle(s.title);
    setEventDate(s.event_date);
    setEventTime(s.event_time);
    setLocation(s.location);
    setOfficerName(s.officer_name ?? "");
    setDescription(s.description ?? "");
    setStatus(s.status);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate || !eventTime.trim() || !location.trim()) {
      toast.error("Lengkapi judul, tanggal, jam, dan lokasi kegiatan.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        event_date: eventDate,
        event_time: eventTime.trim(),
        location: location.trim(),
        officer_name: officerName.trim() || null,
        description: description.trim() || null,
        status,
        created_by: editing?.created_by ?? user?.id ?? null,
      };
      if (editing) {
        await dataService.updateSchedule(editing.id, payload, user?.id ?? null);
        toast.success("Jadwal Posyandu berhasil diperbarui.");
      } else {
        await dataService.createSchedule(payload, user?.id ?? null);
        toast.success("Jadwal Posyandu baru berhasil ditambahkan.");
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan jadwal."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteSchedule(
        deleteTarget.id,
        user?.id ?? null,
        deleteTarget.title
      );
      toast.success("Jadwal Posyandu berhasil dihapus.");
      setDeleteTarget(null);
      await loadData();
    } catch {
      toast.error("Gagal menghapus jadwal.");
    } finally {
      setDeleting(false);
    }
  };

  // Calendar calculation
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{ day: number | null; dateStr?: string }> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ day: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateStr: `${year}-${mm}-${dd}` });
    }
    return cells;
  }, [currentMonth]);

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(currentMonth);

  const eventDates = useMemo(
    () => new Set(schedules.map((s) => s.event_date)),
    [schedules]
  );

  return (
    <AppShell
      title="Jadwal Kegiatan Posyandu"
      subtitle="Kalender dan agenda kegiatan Posyandu Dukuh Gatak 2"
    >
      <div className="space-y-4">
        {isStaff && (
          <div className="flex justify-end">
            <Button size="sm" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Tambah Jadwal Kegiatan
            </Button>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Calendar Card */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <div>
                <CardTitle className="capitalize">{monthLabel}</CardTitle>
                <CardDescription>
                  Tanggal bertitik hijau menandakan kegiatan Posyandu
                </CardDescription>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(
                        currentMonth.getFullYear(),
                        currentMonth.getMonth() - 1,
                        1
                      )
                    )
                  }
                  aria-label="Bulan sebelumnya"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(
                        currentMonth.getFullYear(),
                        currentMonth.getMonth() + 1,
                        1
                      )
                    )
                  }
                  aria-label="Bulan berikutnya"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
                {DAYS_HEADER.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                {calendarDays.map((cell, idx) => {
                  if (!cell.day || !cell.dateStr) {
                    return <div key={`empty-${idx}`} className="h-9" />;
                  }
                  const hasEvent = eventDates.has(cell.dateStr);
                  const isToday =
                    cell.dateStr === new Date().toISOString().split("T")[0];
                  return (
                    <div
                      key={cell.dateStr}
                      className={`relative flex h-9 flex-col items-center justify-center rounded-xl font-semibold ${
                        hasEvent
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : isToday
                          ? "bg-sky-50 text-sky-700 border border-sky-200"
                          : "text-slate-700"
                      }`}
                    >
                      <span>{cell.day}</span>
                      {hasEvent && (
                        <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Schedule List */}
          <div className="space-y-3 lg:col-span-7">
            {loading ? (
              <div className="h-48 animate-pulse rounded-2xl bg-white" />
            ) : schedules.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Belum ada jadwal Posyandu"
                description="Jadwal kegiatan Posyandu yang akan datang akan muncul di sini."
              />
            ) : (
              schedules.map((s) => {
                const st = STATUS_MAP[s.status];
                return (
                  <Card key={s.id} className="hover:border-emerald-200 transition-colors">
                    <CardContent className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={st.variant}>{st.label}</Badge>
                            <span className="text-xs font-bold text-emerald-700">
                              {formatDateId(s.event_date)}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                            {s.title}
                          </h3>
                        </div>

                        {isStaff && (
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openEditModal(s)}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => setDeleteTarget(s)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {s.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {s.description}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-emerald-600" />
                          {s.event_time}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-sky-600" />
                          {s.location}
                        </span>
                        {s.officer_name && (
                          <span className="inline-flex items-center gap-1">
                            <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                            {s.officer_name}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Jadwal Posyandu" : "Tambah Jadwal Posyandu"}
            </DialogTitle>
            <DialogDescription>
              Agenda kegiatan akan langsung tampil untuk kader dan orang tua.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="sc-title">Judul Kegiatan *</Label>
              <Input
                id="sc-title"
                placeholder="Contoh: Posyandu Rutin Bulan Januari"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="sc-date">Tanggal Kegiatan *</Label>
                <Input
                  id="sc-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sc-time">Jam Kegiatan *</Label>
                <Input
                  id="sc-time"
                  placeholder="08:30 - 11:30 WIB"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="sc-loc">Lokasi Kegiatan *</Label>
              <Input
                id="sc-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="sc-officer">Petugas / Kader</Label>
                <Input
                  id="sc-officer"
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sc-status">Status Kegiatan</Label>
                <Select
                  id="sc-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ScheduleStatus)}
                >
                  <option value="terjadwal">Terjadwal</option>
                  <option value="berlangsung">Berlangsung</option>
                  <option value="selesai">Selesai</option>
                  <option value="dibatalkan">Dibatalkan</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="sc-desc">Deskripsi Kegiatan</Label>
              <Textarea
                id="sc-desc"
                placeholder="Rincian layanan: penimbangan, PMT, penyuluhan..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
                  "Simpan Jadwal"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Jadwal Kegiatan?"
        description={`Jadwal "${deleteTarget?.title}" akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
