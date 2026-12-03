"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Baby,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { SmartPosyanduLogo } from "@/components/brand/logo";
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

export default function LoginPage() {
  const { user, loading, isDemoMode, signInWithEmail, signUpParent, signInDemo } =
    useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Masukkan email dan kata sandi.");
      return;
    }
    setSubmitting(true);
    const { error } = await signInWithEmail(email, password);
    setSubmitting(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Berhasil masuk ke SMART POSYANDU.");
    router.push("/");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      toast.error("Lengkapi nama, email, dan kata sandi minimal 6 karakter.");
      return;
    }
    setSubmitting(true);
    const { error, needsConfirmation } = await signUpParent({
      fullName,
      email,
      password,
      phone,
    });
    setSubmitting(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (needsConfirmation) {
      toast.success(
        "Pendaftaran berhasil! Silakan periksa email Anda untuk konfirmasi akun."
      );
      setMode("login");
      return;
    }
    toast.success("Akun Orang Tua berhasil dibuat!");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 px-4 py-8 sm:flex sm:items-center sm:justify-center">
      <div className="mx-auto w-full max-w-md space-y-5">
        {/* Brand Header */}
        <div className="text-center">
          <div className="flex justify-center">
            <SmartPosyanduLogo className="scale-110" />
          </div>
          <p className="mt-3 text-xs font-semibold text-emerald-700">
            Sistem Informasi dan Monitoring Pelayanan Posyandu
          </p>
          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-medium text-slate-600 shadow-xs border border-slate-100">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Dukuh Gatak 2, Kel. Ngestirejo, Tanjungsari, Gunungkidul
          </div>
        </div>

        {/* Auth Card */}
        <Card className="border-slate-200/70 shadow-lg shadow-emerald-950/5">
          <CardHeader className="pb-3">
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("login")}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === "login"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => setMode("register")}
                className={`rounded-lg py-2 text-xs font-bold transition-all ${
                  mode === "register"
                    ? "bg-white text-emerald-700 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Daftar Orang Tua
              </button>
            </div>
            <CardTitle className="pt-2 text-lg">
              {mode === "login" ? "Selamat Datang Kembali" : "Buat Akun Orang Tua"}
            </CardTitle>
            <CardDescription>
              {mode === "login"
                ? "Masuk untuk mengakses layanan digital Posyandu Dukuh Gatak 2."
                : "Daftar untuk memantau pertumbuhan, imunisasi, dan jadwal Posyandu anak Anda."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="nama@email.com"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Kata Sandi</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Masukkan kata sandi"
                      className="pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Tampilkan kata sandi"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? "Memproses..." : "Masuk ke Aplikasi"}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Nama Lengkap Orang Tua / Wali</Label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="reg-name"
                      placeholder="Contoh: Ibu Ratna Sari"
                      className="pl-10"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-phone">Nomor WhatsApp / Telepon</Label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="reg-phone"
                      type="tel"
                      placeholder="0812xxxxxxxx"
                      className="pl-10"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="nama@email.com"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-password">Kata Sandi (min. 6 karakter)</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimal 6 karakter"
                      className="pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={submitting}
                >
                  {submitting ? "Mendaftar..." : "Daftar Akun Orang Tua"}
                </Button>
              </form>
            )}

            {/* Demo Preview Panel when Supabase env vars are not yet set */}
            {isDemoMode && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="warning" className="text-[10px]">
                    Mode Preview Demo Lokal
                  </Badge>
                  <span className="text-[10px] font-medium text-amber-800">
                    Supabase belum dikonfigurasi
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Uji coba seluruh fitur aplikasi menggunakan data fiktif DEMO
                  berdasarkan peran pengguna:
                </p>
                <div className="grid gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="justify-start border-emerald-200 bg-white hover:bg-emerald-50"
                    onClick={() => {
                      toast.success("Masuk sebagai Kader Posyandu [DEMO]");
                      signInDemo("kader");
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span>Masuk sebagai Kader Posyandu</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="justify-start border-sky-200 bg-white hover:bg-sky-50"
                    onClick={() => {
                      toast.success("Masuk sebagai Admin Posyandu [DEMO]");
                      signInDemo("admin");
                    }}
                  >
                    <UserCog className="h-4 w-4 text-sky-600" />
                    <span>Masuk sebagai Admin</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="justify-start border-slate-200 bg-white hover:bg-slate-50"
                    onClick={() => {
                      toast.success("Masuk sebagai Orang Tua [DEMO]");
                      signInDemo("orang_tua");
                    }}
                  >
                    <Baby className="h-4 w-4 text-emerald-600" />
                    <span>Masuk sebagai Orang Tua (2 Anak Terkait)</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          Program Kerja KKN • Kelurahan Ngestirejo, Kab. Gunungkidul
        </p>
      </div>
    </div>
  );
}
