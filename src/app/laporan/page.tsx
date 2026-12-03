"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Baby,
  CalendarDays,
  Download,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  Printer,
  Syringe,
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
import { Input, Label } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import { formatDateId } from "@/lib/utils";
import type {
  Child,
  ChildMeasurement,
  Immunization,
  PosyanduSchedule,
  PregnancyCheckup,
  PregnantMother,
} from "@/types/database";

type PeriodMode = "semua" | "harian" | "bulanan" | "tahunan";
type CategoryFilter =
  | "semua"
  | "penimbangan"
  | "ibu_hamil"
  | "imunisasi"
  | "kegiatan";

export default function LaporanPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<Child[]>([]);
  const [mothers, setMothers] = useState<PregnantMother[]>([]);
  const [measurements, setMeasurements] = useState<ChildMeasurement[]>([]);
  const [pregCheckups, setPregCheckups] = useState<PregnancyCheckup[]>([]);
  const [immunizations, setImmunizations] = useState<Immunization[]>([]);
  const [schedules, setSchedules] = useState<PosyanduSchedule[]>([]);

  // Filters
  const [period, setPeriod] = useState<PeriodMode>("semua");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [selectedYear, setSelectedYear] = useState(
    String(new Date().getFullYear())
  );
  const [category, setCategory] = useState<CategoryFilter>("semua");

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [c, m, meas, pc, imm, sch] = await Promise.all([
          dataService.getChildren(user),
          dataService.getPregnantMothers(),
          dataService.getMeasurements(undefined, user),
          dataService.getPregnancyCheckups(),
          dataService.getImmunizations(undefined, user),
          dataService.getSchedules(),
        ]);
        if (!active) return;
        setChildren(c);
        setMothers(m);
        setMeasurements(meas);
        setPregCheckups(pc);
        setImmunizations(imm);
        setSchedules(sch);
      } catch {
        toast.error("Gagal memuat data laporan Posyandu.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const matchPeriod = (dateStr: string | null | undefined) => {
    if (!dateStr) return period === "semua";
    if (period === "semua") return true;
    if (period === "harian") return dateStr.slice(0, 10) === selectedDate;
    if (period === "bulanan") return dateStr.slice(0, 7) === selectedMonth;
    if (period === "tahunan") return dateStr.slice(0, 4) === selectedYear;
    return true;
  };

  const filteredMeasurements = useMemo(
    () => measurements.filter((m) => matchPeriod(m.examination_date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [measurements, period, selectedDate, selectedMonth, selectedYear]
  );

  const filteredPregCheckups = useMemo(
    () => pregCheckups.filter((c) => matchPeriod(c.examination_date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pregCheckups, period, selectedDate, selectedMonth, selectedYear]
  );

  const filteredImmunizations = useMemo(
    () =>
      immunizations.filter((i) =>
        matchPeriod(i.administration_date || i.next_schedule)
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [immunizations, period, selectedDate, selectedMonth, selectedYear]
  );

  const filteredSchedules = useMemo(
    () => schedules.filter((s) => matchPeriod(s.event_date)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schedules, period, selectedDate, selectedMonth, selectedYear]
  );

  const periodLabel = useMemo(() => {
    if (period === "harian") return `Harian (${formatDateId(selectedDate)})`;
    if (period === "bulanan") return `Bulanan (${selectedMonth})`;
    if (period === "tahunan") return `Tahunan (${selectedYear})`;
    return "Semua Periode";
  }, [period, selectedDate, selectedMonth, selectedYear]);

  const handleExportPdf = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      doc.setFontSize(14);
      doc.text("LAPORAN PELAYANAN SMART POSYANDU", 14, 16);
      doc.setFontSize(10);
      doc.text(
        "Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kab. Gunungkidul",
        14,
        22
      );
      doc.text(`Periode: ${periodLabel} | Dicetak: ${formatDateId(new Date().toISOString())}`, 14, 28);

      autoTable(doc, {
        startY: 34,
        head: [["Indikator Ringkasan", "Jumlah"]],
        body: [
          ["Total Balita Terdaftar", String(children.length)],
          ["Jumlah Kunjungan Penimbangan Balita", String(filteredMeasurements.length)],
          ["Total Ibu Hamil Terdaftar", String(mothers.length)],
          ["Pemeriksaan Ibu Hamil (Periode)", String(filteredPregCheckups.length)],
          ["Rekap Imunisasi (Periode)", String(filteredImmunizations.length)],
          ["Rekap Kegiatan Posyandu (Periode)", String(filteredSchedules.length)],
        ],
        theme: "grid",
        headStyles: { fillColor: [5, 150, 105] },
      });

      if (category === "semua" || category === "penimbangan") {
        const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } })
          .lastAutoTable?.finalY ?? 80;
        autoTable(doc, {
          startY: lastY + 8,
          head: [["Tanggal", "Nama Balita", "BB (kg)", "TB (cm)", "Vit A", "PMT"]],
          body: filteredMeasurements.map((m) => [
            m.examination_date,
            m.child?.full_name || "-",
            String(m.weight),
            String(m.height),
            m.vitamin_a,
            m.pmt,
          ]),
          theme: "striped",
          headStyles: { fillColor: [2, 132, 199] },
        });
      }

      if (category === "semua" || category === "imunisasi") {
        const lastY = (doc as unknown as { lastAutoTable?: { finalY: number } })
          .lastAutoTable?.finalY ?? 120;
        autoTable(doc, {
          startY: lastY + 8,
          head: [["Nama Balita", "Vaksin", "Tgl Pemberian", "Jadwal Berikutnya", "Status"]],
          body: filteredImmunizations.map((i) => [
            i.child?.full_name || "-",
            i.vaccine_name,
            i.administration_date || "-",
            i.next_schedule || "-",
            i.status,
          ]),
          theme: "striped",
          headStyles: { fillColor: [5, 150, 105] },
        });
      }

      doc.save(`laporan-smart-posyandu-${Date.now()}.pdf`);
      toast.success("Laporan PDF berhasil diunduh.");
    } catch {
      toast.error("Gagal membuat file PDF.");
    }
  };

  const handleExportExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();

      const summarySheet = XLSX.utils.json_to_sheet([
        { Indikator: "Wilayah", Nilai: "Dukuh Gatak 2, Kel. Ngestirejo, Tanjungsari, Gunungkidul" },
        { Indikator: "Periode Laporan", Nilai: periodLabel },
        { Indikator: "Total Balita Terdaftar", Nilai: children.length },
        { Indikator: "Jumlah Kunjungan Balita", Nilai: filteredMeasurements.length },
        { Indikator: "Total Ibu Hamil Terdaftar", Nilai: mothers.length },
        { Indikator: "Pemeriksaan Ibu Hamil", Nilai: filteredPregCheckups.length },
        { Indikator: "Catatan Imunisasi", Nilai: filteredImmunizations.length },
        { Indikator: "Kegiatan Posyandu", Nilai: filteredSchedules.length },
      ]);
      XLSX.utils.book_append_sheet(wb, summarySheet, "Ringkasan");

      const measSheet = XLSX.utils.json_to_sheet(
        filteredMeasurements.map((m) => ({
          Tanggal: m.examination_date,
          Nama_Balita: m.child?.full_name || "-",
          Berat_kg: m.weight,
          Tinggi_cm: m.height,
          Lingkar_Kepala_cm: m.head_circumference ?? "",
          LILA_cm: m.arm_circumference ?? "",
          Vitamin_A: m.vitamin_a,
          PMT: m.pmt,
          Catatan: m.notes ?? "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, measSheet, "Penimbangan_Balita");

      const immSheet = XLSX.utils.json_to_sheet(
        filteredImmunizations.map((i) => ({
          Nama_Balita: i.child?.full_name || "-",
          Jenis_Imunisasi: i.vaccine_name,
          Tanggal_Pemberian: i.administration_date ?? "",
          Jadwal_Berikutnya: i.next_schedule ?? "",
          Status: i.status,
          Catatan: i.notes ?? "",
        }))
      );
      XLSX.utils.book_append_sheet(wb, immSheet, "Imunisasi");

      const motherSheet = XLSX.utils.json_to_sheet(
        mothers.map((m) => ({
          Nama_Ibu: m.full_name,
          HPHT: m.hpht,
          HPL: m.estimated_delivery_date,
          Status: m.pregnancy_status,
          Alamat: m.address,
        }))
      );
      XLSX.utils.book_append_sheet(wb, motherSheet, "Ibu_Hamil");

      const schedSheet = XLSX.utils.json_to_sheet(
        filteredSchedules.map((s) => ({
          Judul: s.title,
          Tanggal: s.event_date,
          Jam: s.event_time,
          Lokasi: s.location,
          Petugas: s.officer_name ?? "",
          Status: s.status,
        }))
      );
      XLSX.utils.book_append_sheet(wb, schedSheet, "Kegiatan_Posyandu");

      XLSX.writeFile(wb, `laporan-smart-posyandu-${Date.now()}.xlsx`);
      toast.success("Laporan Excel (.xlsx) berhasil diunduh.");
    } catch {
      toast.error("Gagal membuat file Excel.");
    }
  };

  return (
    <AppShell
      title="Laporan Posyandu"
      subtitle="Rekap otomatis data balita, penimbangan, ibu hamil, imunisasi, dan kegiatan"
      allowedRoles={["admin", "kader"]}
    >
      <div className="space-y-4">
        {/* Filter & Export Toolbar */}
        <Card className="no-print">
          <CardContent className="p-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label htmlFor="rep-period">Filter Periode</Label>
                <Select
                  id="rep-period"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as PeriodMode)}
                >
                  <option value="semua">Semua Periode</option>
                  <option value="harian">Harian</option>
                  <option value="bulanan">Bulanan</option>
                  <option value="tahunan">Tahunan</option>
                </Select>
              </div>

              {period === "harian" && (
                <div className="space-y-1">
                  <Label htmlFor="rep-date">Pilih Tanggal</Label>
                  <Input
                    id="rep-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              )}

              {period === "bulanan" && (
                <div className="space-y-1">
                  <Label htmlFor="rep-month">Pilih Bulan</Label>
                  <Input
                    id="rep-month"
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  />
                </div>
              )}

              {period === "tahunan" && (
                <div className="space-y-1">
                  <Label htmlFor="rep-year">Pilih Tahun</Label>
                  <Input
                    id="rep-year"
                    type="number"
                    min={2020}
                    max={2035}
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1">
                <Label htmlFor="rep-cat">Kategori Pemeriksaan</Label>
                <Select
                  id="rep-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategoryFilter)}
                >
                  <option value="semua">Semua Kategori</option>
                  <option value="penimbangan">Penimbangan Balita</option>
                  <option value="ibu_hamil">Pemeriksaan Ibu Hamil</option>
                  <option value="imunisasi">Imunisasi Balita</option>
                  <option value="kegiatan">Kegiatan Posyandu</option>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <Button size="sm" onClick={handleExportPdf} disabled={loading}>
                <FileText className="h-4 w-4" />
                Export PDF
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleExportExcel}
                disabled={loading}
              >
                <FileSpreadsheet className="h-4 w-4" />
                Export Excel
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                disabled={loading}
              >
                <Printer className="h-4 w-4" />
                Print Laporan
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Printable Report Header */}
        <div className="hidden print:block border-b pb-3 mb-4">
          <h2 className="text-lg font-bold">
            LAPORAN PELAYANAN SMART POSYANDU
          </h2>
          <p className="text-xs">
            Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kabupaten Gunungkidul
          </p>
          <p className="text-xs mt-1">Periode: {periodLabel}</p>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card className="print-full">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Balita Terdaftar</span>
                <Baby className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {children.length}
              </p>
            </CardContent>
          </Card>

          <Card className="print-full">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Kunjungan Timbang</span>
                <Download className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {filteredMeasurements.length}
              </p>
            </CardContent>
          </Card>

          <Card className="print-full">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Ibu Hamil</span>
                <HeartPulse className="h-4 w-4 text-rose-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {mothers.length}
              </p>
            </CardContent>
          </Card>

          <Card className="print-full">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Imunisasi / Agenda</span>
                <Syringe className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-slate-900">
                {filteredImmunizations.length} / {filteredSchedules.length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Rekap Hasil Penimbangan */}
        {(category === "semua" || category === "penimbangan") && (
          <Card className="print-full">
            <CardHeader>
              <CardTitle>Rekap Hasil Penimbangan Balita</CardTitle>
              <CardDescription>
                Periode: {periodLabel} ({filteredMeasurements.length} catatan)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredMeasurements.length === 0 ? (
                <p className="py-4 text-xs text-slate-400">
                  Tidak ada data penimbangan pada periode yang dipilih.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Tanggal</th>
                        <th className="px-3 py-2">Nama Balita</th>
                        <th className="px-3 py-2">BB</th>
                        <th className="px-3 py-2">TB</th>
                        <th className="px-3 py-2">Vit A</th>
                        <th className="px-3 py-2">PMT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredMeasurements.map((m) => (
                        <tr key={m.id}>
                          <td className="px-3 py-2">{formatDateId(m.examination_date)}</td>
                          <td className="px-3 py-2 font-semibold">{m.child?.full_name || "-"}</td>
                          <td className="px-3 py-2">{m.weight} kg</td>
                          <td className="px-3 py-2">{m.height} cm</td>
                          <td className="px-3 py-2">{m.vitamin_a}</td>
                          <td className="px-3 py-2">{m.pmt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Rekap Ibu Hamil */}
        {(category === "semua" || category === "ibu_hamil") && (
          <Card className="print-full">
            <CardHeader>
              <CardTitle>Rekap Pemeriksaan Ibu Hamil</CardTitle>
              <CardDescription>
                {filteredPregCheckups.length} pemeriksaan pada periode {periodLabel}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredPregCheckups.length === 0 ? (
                <p className="py-4 text-xs text-slate-400">
                  Tidak ada pemeriksaan ibu hamil pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Tanggal</th>
                        <th className="px-3 py-2">Nama Ibu</th>
                        <th className="px-3 py-2">Usia Hamil</th>
                        <th className="px-3 py-2">Tekanan Darah</th>
                        <th className="px-3 py-2">Berat Badan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPregCheckups.map((c) => (
                        <tr key={c.id}>
                          <td className="px-3 py-2">{formatDateId(c.examination_date)}</td>
                          <td className="px-3 py-2 font-semibold">{c.mother?.full_name || "-"}</td>
                          <td className="px-3 py-2">{c.gestational_age} mgg</td>
                          <td className="px-3 py-2">{c.blood_pressure} mmHg</td>
                          <td className="px-3 py-2">{c.weight} kg</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Rekap Imunisasi */}
        {(category === "semua" || category === "imunisasi") && (
          <Card className="print-full">
            <CardHeader>
              <CardTitle>Rekap Imunisasi Balita</CardTitle>
              <CardDescription>
                {filteredImmunizations.length} catatan imunisasi
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredImmunizations.length === 0 ? (
                <p className="py-4 text-xs text-slate-400">
                  Tidak ada catatan imunisasi pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Nama Balita</th>
                        <th className="px-3 py-2">Jenis Imunisasi</th>
                        <th className="px-3 py-2">Tgl Pemberian</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredImmunizations.map((i) => (
                        <tr key={i.id}>
                          <td className="px-3 py-2 font-semibold">{i.child?.full_name || "-"}</td>
                          <td className="px-3 py-2">{i.vaccine_name}</td>
                          <td className="px-3 py-2">
                            {i.administration_date
                              ? formatDateId(i.administration_date)
                              : i.next_schedule
                              ? `Jadwal: ${formatDateId(i.next_schedule)}`
                              : "-"}
                          </td>
                          <td className="px-3 py-2">
                            <Badge variant={i.status === "selesai" ? "default" : "secondary"}>
                              {i.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Rekap Kegiatan Posyandu */}
        {(category === "semua" || category === "kegiatan") && (
          <Card className="print-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-emerald-600" />
                Rekap Kegiatan Posyandu
              </CardTitle>
              <CardDescription>
                {filteredSchedules.length} agenda kegiatan
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredSchedules.length === 0 ? (
                <p className="py-4 text-xs text-slate-400">
                  Tidak ada agenda kegiatan pada periode ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Tanggal</th>
                        <th className="px-3 py-2">Judul Kegiatan</th>
                        <th className="px-3 py-2">Lokasi</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredSchedules.map((s) => (
                        <tr key={s.id}>
                          <td className="px-3 py-2">{formatDateId(s.event_date)}</td>
                          <td className="px-3 py-2 font-semibold">{s.title}</td>
                          <td className="px-3 py-2">{s.location}</td>
                          <td className="px-3 py-2">
                            <Badge variant="outline">{s.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
