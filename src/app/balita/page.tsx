"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Baby,
  ChevronRight,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import {
  calculateAgeInMonths,
  formatAgeLabel,
  maskNik,
} from "@/lib/utils";
import type { Child } from "@/types/database";

export default function ChildrenListPage() {
  const { user, isStaff } = useAuth();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [deleteTarget, setDeleteTarget] = useState<Child | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const list = await dataService.getChildren(user);
      setChildren(list);
    } catch {
      toast.error("Gagal memuat data balita.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filtered = useMemo(() => {
    return children.filter((c) => {
      const q = search.trim().toLowerCase();
      if (
        q &&
        !c.full_name.toLowerCase().includes(q) &&
        !c.registration_number.toLowerCase().includes(q) &&
        !c.mother_name.toLowerCase().includes(q)
      ) {
        return false;
      }

      if (genderFilter !== "all" && c.gender !== genderFilter) return false;

      if (statusFilter === "aktif" && !c.is_active) return false;
      if (statusFilter === "nonaktif" && c.is_active) return false;

      if (ageFilter !== "all") {
        const months = calculateAgeInMonths(c.birth_date);
        if (ageFilter === "0-11" && months > 11) return false;
        if (ageFilter === "12-23" && (months < 12 || months > 23)) return false;
        if (ageFilter === "24-59" && (months < 24 || months > 59)) return false;
        if (ageFilter === "60+" && months < 60) return false;
      }

      return true;
    });
  }, [children, search, genderFilter, ageFilter, statusFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dataService.deleteChild(
        deleteTarget.id,
        user?.id ?? null,
        deleteTarget.full_name
      );
      toast.success(`Data ${deleteTarget.full_name} berhasil dihapus.`);
      setChildren((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      toast.error("Gagal menghapus data balita.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppShell
      title={isStaff ? "Data Balita" : "Data Anak Saya"}
      subtitle={
        isStaff
          ? "Daftar peserta balita terdaftar di Posyandu Dukuh Gatak 2"
          : "Pantau profil dan riwayat kesehatan anak Anda"
      }
    >
      <div className="space-y-4">
        {/* Search & Action Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Cari nama balita, no. registrasi, atau nama ibu..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {isStaff && (
            <Button asChild className="shrink-0">
              <Link href="/balita/tambah">
                <Plus className="h-4 w-4" />
                Tambah Balita
              </Link>
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-3 gap-2 sm:max-w-xl">
          <Select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            aria-label="Filter Jenis Kelamin"
          >
            <option value="all">Semua JK</option>
            <option value="L">Laki-laki</option>
            <option value="P">Perempuan</option>
          </Select>

          <Select
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            aria-label="Filter Rentang Usia"
          >
            <option value="all">Semua Usia</option>
            <option value="0-11">0 - 11 bln</option>
            <option value="12-23">12 - 23 bln</option>
            <option value="24-59">24 - 59 bln</option>
            <option value="60+">60+ bln</option>
          </Select>

          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter Status Keaktifan"
          >
            <option value="all">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </Select>
        </div>

        {/* List / Table */}
        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl bg-white border border-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Baby}
            title="Data balita tidak ditemukan"
            description={
              search || genderFilter !== "all" || ageFilter !== "all"
                ? "Coba ubah kata kunci pencarian atau filter yang dipilih."
                : isStaff
                ? "Belum ada balita terdaftar. Mulai tambahkan data balita pertama."
                : "Belum ada data anak yang ditautkan ke akun Anda. Hubungi kader Posyandu untuk menautkan akun."
            }
            action={
              isStaff ? (
                <Button asChild size="sm">
                  <Link href="/balita/tambah">
                    <Plus className="h-4 w-4" />
                    Tambah Balita
                  </Link>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <p className="text-xs font-medium text-slate-500">
              Menampilkan {filtered.length} dari {children.length} balita
            </p>

            {/* Mobile Cards */}
            <div className="grid gap-3 md:hidden">
              {filtered.map((child) => (
                <Card
                  key={child.id}
                  className="transition-all hover:border-emerald-200"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/balita/${child.id}`}
                        className="flex min-w-0 flex-1 items-start gap-3"
                      >
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-bold ${
                            child.gender === "L"
                              ? "bg-sky-50 text-sky-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {child.full_name.replace("[DEMO] ", "").charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="truncate text-sm font-bold text-slate-900">
                              {child.full_name}
                            </h3>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {child.registration_number} •{" "}
                            {child.gender === "L" ? "Laki-laki" : "Perempuan"} •{" "}
                            {formatAgeLabel(child.birth_date)}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Ibu: {child.mother_name}
                          </p>
                        </div>
                      </Link>
                      <Badge
                        variant={child.is_active ? "default" : "outline"}
                        className="shrink-0 text-[10px]"
                      >
                        {child.is_active ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                      <span className="text-slate-400">
                        NIK: {maskNik(child.nik)}
                      </span>
                      <div className="flex items-center gap-2">
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(child)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                            aria-label={`Hapus ${child.full_name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                        <Link
                          href={`/balita/${child.id}`}
                          className="inline-flex items-center gap-1 font-semibold text-emerald-600"
                        >
                          Detail <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Desktop Table */}
            <Card className="hidden md:block overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-bold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Nama Balita & Reg</th>
                      <th className="px-4 py-3">JK / Usia</th>
                      <th className="px-4 py-3">Nama Ibu</th>
                      <th className="px-4 py-3">NIK (Terbatas)</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((child) => (
                      <tr
                        key={child.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/balita/${child.id}`}
                            className="font-bold text-slate-900 hover:text-emerald-700"
                          >
                            {child.full_name}
                          </Link>
                          <p className="text-xs text-slate-400">
                            {child.registration_number}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <span className="font-semibold">
                            {child.gender === "L" ? "Laki-laki" : "Perempuan"}
                          </span>
                          <p className="text-slate-400">
                            {formatAgeLabel(child.birth_date)}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-700">
                          {child.mother_name}
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-slate-500">
                          {maskNik(child.nik)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={child.is_active ? "default" : "outline"}>
                            <UserCheck className="mr-1 h-3 w-3" />
                            {child.is_active ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/balita/${child.id}`}>Detail</Link>
                            </Button>
                            {isStaff && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => setDeleteTarget(child)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Hapus Data Balita?"
        description={`Data "${deleteTarget?.full_name}" beserta seluruh riwayat pemeriksaan dan imunisasinya akan dihapus permanen.`}
        loading={deleting}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
