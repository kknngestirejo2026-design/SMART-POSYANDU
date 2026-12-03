"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  KeyRound,
  Loader2,
  LogOut,
  RotateCcw,
  Save,
  Shield,
  User,
  Users,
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
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService, resetDemoDb } from "@/lib/data-service";
import { getRoleLabel } from "@/lib/utils";
import type { PosyanduSettings, Profile, UserRole } from "@/types/database";

export default function ProfilPage() {
  const {
    user,
    isAdmin,
    isDemoMode,
    signOut,
    refreshProfile,
    updatePassword,
    signInDemo,
  } = useAuth();

  // Edit profile
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Change password
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  // Admin: Posyandu identity settings
  const [settings, setSettings] = useState<PosyanduSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin: Manage users/kader
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name);
    setPhone(user.phone ?? "");

    if (isAdmin) {
      Promise.all([
        dataService.getPosyanduSettings(),
        dataService.getProfiles(),
      ])
        .then(([s, p]) => {
          setSettings(s);
          setProfiles(p);
        })
        .catch(() => {});
    }
  }, [user, isAdmin]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !fullName.trim()) {
      toast.error("Nama lengkap tidak boleh kosong.");
      return;
    }
    setSavingProfile(true);
    try {
      await dataService.updateProfile(user.id, {
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      });
      await refreshProfile();
      toast.success("Profil akun berhasil diperbarui.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal memperbarui profil."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Kata sandi baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setSavingPass(true);
    const { error } = await updatePassword(newPassword);
    setSavingPass(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success(
      isDemoMode
        ? "Simulasi ganti kata sandi berhasil (Mode Demo)."
        : "Kata sandi berhasil diperbarui."
    );
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const updated = await dataService.updatePosyanduSettings(
        settings,
        user?.id ?? null
      );
      setSettings(updated);
      toast.success("Identitas Posyandu berhasil disimpan.");
    } catch {
      toast.error("Gagal menyimpan pengaturan Posyandu.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRoleChange = async (targetId: string, newRole: UserRole) => {
    try {
      await dataService.updateProfile(targetId, { role: newRole });
      setProfiles((prev) =>
        prev.map((p) => (p.id === targetId ? { ...p, role: newRole } : p))
      );
      toast.success("Peran pengguna berhasil diperbarui.");
    } catch {
      toast.error("Gagal memperbarui peran pengguna.");
    }
  };

  const handleToggleActive = async (p: Profile) => {
    try {
      await dataService.updateProfile(p.id, { is_active: !p.is_active });
      setProfiles((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, is_active: !item.is_active } : item
        )
      );
      toast.success("Status pengguna berhasil diubah.");
    } catch {
      toast.error("Gagal mengubah status pengguna.");
    }
  };

  return (
    <AppShell
      title="Profil & Pengaturan"
      subtitle="Kelola informasi akun, keamanan, dan identitas Posyandu"
    >
      <div className="space-y-5">
        {/* Account Overview */}
        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-xl font-extrabold text-emerald-700">
                {user?.full_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {user?.full_name}
                </h2>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <Badge variant="default">
                    <Shield className="mr-1 h-3 w-3" />
                    {getRoleLabel(user?.role ?? "")}
                  </Badge>
                </div>
              </div>
            </div>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => signOut()}
            >
              <LogOut className="h-4 w-4" />
              Keluar dari Aplikasi
            </Button>
          </CardContent>
        </Card>

        {/* Demo Mode Quick Role Switcher & Reset */}
        {isDemoMode && (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <CardTitle className="text-sm">Kontrol Mode Preview Demo</CardTitle>
              <CardDescription>
                Uji hak akses peran berbeda atau reset data demo ke kondisi awal
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={user?.role === "admin" ? "default" : "outline"}
                onClick={() => {
                  signInDemo("admin");
                  toast.success("Beralih ke peran Admin [DEMO]");
                }}
              >
                Peran Admin
              </Button>
              <Button
                size="sm"
                variant={user?.role === "kader" ? "default" : "outline"}
                onClick={() => {
                  signInDemo("kader");
                  toast.success("Beralih ke peran Kader [DEMO]");
                }}
              >
                Peran Kader
              </Button>
              <Button
                size="sm"
                variant={user?.role === "orang_tua" ? "default" : "outline"}
                onClick={() => {
                  signInDemo("orang_tua");
                  toast.success("Beralih ke peran Orang Tua [DEMO]");
                }}
              >
                Peran Orang Tua
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  resetDemoDb();
                  toast.success("Data demo dikembalikan ke kondisi awal.");
                  window.location.reload();
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset Data Demo
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 lg:grid-cols-2">
          {/* Edit Profil */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-4 w-4 text-emerald-600" />
                Edit Profil Akun
              </CardTitle>
              <CardDescription>
                Perbarui nama tampilan dan nomor telepon kontak
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="prof-name">Nama Lengkap *</Label>
                  <Input
                    id="prof-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="prof-phone">Nomor Telepon / WhatsApp</Label>
                  <Input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <Button type="submit" size="sm" disabled={savingProfile}>
                  {savingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Simpan Profil
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Ganti Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-sky-600" />
                Ganti Kata Sandi
              </CardTitle>
              <CardDescription>
                Gunakan minimal 6 karakter untuk keamanan akun Anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="pass-new">Kata Sandi Baru *</Label>
                  <Input
                    id="pass-new"
                    type="password"
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pass-confirm">Konfirmasi Kata Sandi *</Label>
                  <Input
                    id="pass-confirm"
                    type="password"
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  disabled={savingPass}
                >
                  {savingPass ? "Memproses..." : "Perbarui Kata Sandi"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Admin Only: Pengaturan Identitas Posyandu */}
        {isAdmin && settings && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-emerald-600" />
                Pengaturan Identitas Posyandu (Khusus Admin)
              </CardTitle>
              <CardDescription>
                Informasi resmi Posyandu Dukuh Gatak 2, Kelurahan Ngestirejo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="set-name">Nama Posyandu</Label>
                    <Input
                      id="set-name"
                      value={settings.posyandu_name}
                      onChange={(e) =>
                        setSettings({ ...settings, posyandu_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-head">Ketua Kader</Label>
                    <Input
                      id="set-head"
                      value={settings.head_kader_name ?? ""}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          head_kader_name: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-kel">Kelurahan</Label>
                    <Input
                      id="set-kel"
                      value={settings.kelurahan}
                      onChange={(e) =>
                        setSettings({ ...settings, kelurahan: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-kap">Kapanewon</Label>
                    <Input
                      id="set-kap"
                      value={settings.kapanewon}
                      onChange={(e) =>
                        setSettings({ ...settings, kapanewon: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-kab">Kabupaten</Label>
                    <Input
                      id="set-kab"
                      value={settings.kabupaten}
                      onChange={(e) =>
                        setSettings({ ...settings, kabupaten: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="set-phone">Telepon Posyandu</Label>
                    <Input
                      id="set-phone"
                      value={settings.contact_phone ?? ""}
                      onChange={(e) =>
                        setSettings({ ...settings, contact_phone: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="set-addr">Alamat Lengkap</Label>
                    <Textarea
                      id="set-addr"
                      value={settings.address}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                    />
                  </div>
                </div>
                <Button type="submit" size="sm" disabled={savingSettings}>
                  {savingSettings ? "Menyimpan..." : "Simpan Identitas Posyandu"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Admin Only: Kelola Pengguna & Kader */}
        {isAdmin && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4 text-sky-600" />
                Kelola Pengguna & Kader Posyandu (Khusus Admin)
              </CardTitle>
              <CardDescription>
                Atur peran (Admin, Kader, Orang Tua) dan status keaktifan pengguna
              </CardDescription>
            </CardHeader>
            <CardContent>
              {profiles.length === 0 ? (
                <p className="py-4 text-xs text-slate-400">
                  Belum ada data pengguna terdaftar.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {profiles.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {p.full_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.email} {p.phone ? `• ${p.phone}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select
                          value={p.role}
                          onChange={(e) =>
                            handleRoleChange(p.id, e.target.value as UserRole)
                          }
                          disabled={p.id === user?.id}
                          className="w-40"
                        >
                          <option value="admin">Admin</option>
                          <option value="kader">Kader Posyandu</option>
                          <option value="orang_tua">Orang Tua</option>
                        </Select>
                        <Button
                          size="sm"
                          variant={p.is_active ? "outline" : "destructive"}
                          disabled={p.id === user?.id}
                          onClick={() => handleToggleActive(p)}
                        >
                          {p.is_active ? "Aktif" : "Nonaktif"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
