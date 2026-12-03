"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { dataService } from "@/lib/data-service";
import type { Child, Gender, Profile } from "@/types/database";

interface ChildFormProps {
  initialData?: Child | null;
  onSaved?: (saved: Child) => void;
  cancelHref?: string;
}

export function ChildForm({
  initialData,
  onSaved,
  cancelHref = "/balita",
}: ChildFormProps) {
  const { user, isStaff } = useAuth();
  const router = useRouter();
  const isEdit = Boolean(initialData);

  const [submitting, setSubmitting] = useState(false);
  const [parentUsers, setParentUsers] = useState<Profile[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialData?.photo_url ?? null
  );

  const [registrationNumber, setRegistrationNumber] = useState(
    initialData?.registration_number ??
      `GTK2-${new Date().getFullYear()}-${String(
        Math.floor(100 + Math.random() * 900)
      )}`
  );
  const [nik, setNik] = useState(initialData?.nik ?? "");
  const [fullName, setFullName] = useState(initialData?.full_name ?? "");
  const [birthPlace, setBirthPlace] = useState(
    initialData?.birth_place ?? "Gunungkidul"
  );
  const [birthDate, setBirthDate] = useState(initialData?.birth_date ?? "");
  const [gender, setGender] = useState<Gender>(initialData?.gender ?? "L");
  const [motherName, setMotherName] = useState(initialData?.mother_name ?? "");
  const [fatherName, setFatherName] = useState(initialData?.father_name ?? "");
  const [address, setAddress] = useState(
    initialData?.address ?? "Dukuh Gatak 2, Kel. Ngestirejo, Tanjungsari"
  );
  const [parentPhone, setParentPhone] = useState(
    initialData?.parent_phone ?? ""
  );
  const [parentUserId, setParentUserId] = useState(
    initialData?.parent_user_id ?? ""
  );
  const [registrationDate, setRegistrationDate] = useState(
    initialData?.registration_date ?? new Date().toISOString().split("T")[0]
  );
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);

  useEffect(() => {
    if (!isStaff) return;
    dataService
      .getProfiles()
      .then((list) =>
        setParentUsers(list.filter((p) => p.role === "orang_tua"))
      )
      .catch(() => {});
  }, [isStaff]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 2 MB.");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !birthDate || !motherName.trim() || !address.trim()) {
      toast.error("Mohon lengkapi seluruh kolom wajib bertanda *.");
      return;
    }
    const cleanNik = nik.trim();
    if (cleanNik && !/^\d{16}$/.test(cleanNik)) {
      toast.error("NIK harus terdiri dari tepat 16 digit angka jika diisi.");
      return;
    }

    setSubmitting(true);
    try {
      let photoUrl = initialData?.photo_url ?? null;
      if (photoFile) {
        photoUrl = await dataService.uploadChildPhoto(
          photoFile,
          registrationNumber.trim()
        );
      }

      const payload = {
        registration_number: registrationNumber.trim(),
        nik: cleanNik || null,
        full_name: fullName.trim(),
        birth_place: birthPlace.trim() || "Gunungkidul",
        birth_date: birthDate,
        gender,
        mother_name: motherName.trim(),
        father_name: fatherName.trim() || null,
        address: address.trim(),
        parent_phone: parentPhone.trim() || null,
        parent_user_id: parentUserId || null,
        registration_date: registrationDate,
        is_active: isActive,
        photo_url: photoUrl,
      };

      const saved = isEdit && initialData
        ? await dataService.updateChild(initialData.id, payload, user?.id ?? null)
        : await dataService.createChild(payload, user?.id ?? null);

      toast.success(
        isEdit
          ? "Data balita berhasil diperbarui."
          : "Data balita baru berhasil disimpan."
      );
      if (onSaved) {
        onSaved(saved);
      } else {
        router.push(`/balita/${saved.id}`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Gagal menyimpan data balita."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Upload Foto Opsional */}
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {photoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview}
                  alt="Preview foto balita"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Camera className="h-6 w-6 text-slate-400" />
              )}
            </div>
            <div>
              <Label htmlFor="child-photo" className="block">
                Foto Balita (Opsional, maks. 2 MB)
              </Label>
              <input
                id="child-photo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoChange}
                className="mt-1.5 block text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="reg-no">Nomor Registrasi Balita *</Label>
              <Input
                id="reg-no"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nik">NIK Anak (Opsional, 16 digit — Akses Terbatas)</Label>
              <Input
                id="nik"
                inputMode="numeric"
                maxLength={16}
                placeholder="3403xxxxxxxxxxxx"
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="full-name">Nama Lengkap Anak *</Label>
              <Input
                id="full-name"
                placeholder="Contoh: Arka Pratama Wijaya"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="birth-place">Tempat Lahir *</Label>
              <Input
                id="birth-place"
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="birth-date">Tanggal Lahir *</Label>
              <Input
                id="birth-date"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gender">Jenis Kelamin *</Label>
              <Select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-date">Tanggal Pendaftaran *</Label>
              <Input
                id="reg-date"
                type="date"
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mother-name">Nama Ibu *</Label>
              <Input
                id="mother-name"
                placeholder="Nama lengkap ibu"
                value={motherName}
                onChange={(e) => setMotherName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="father-name">Nama Ayah</Label>
              <Input
                id="father-name"
                placeholder="Nama lengkap ayah"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="parent-phone">Nomor Telepon / WhatsApp Orang Tua</Label>
              <Input
                id="parent-phone"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status-aktif">Status Keaktifan Peserta</Label>
              <Select
                id="status-aktif"
                value={isActive ? "aktif" : "nonaktif"}
                onChange={(e) => setIsActive(e.target.value === "aktif")}
              >
                <option value="aktif">Aktif Mengikuti Posyandu</option>
                <option value="nonaktif">Tidak Aktif / Lulus Usia Balita</option>
              </Select>
            </div>

            {parentUsers.length > 0 && (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="parent-account">
                  Tautkan ke Akun Orang Tua (Opsional — untuk akses halaman Orang Tua)
                </Label>
                <Select
                  id="parent-account"
                  value={parentUserId}
                  onChange={(e) => setParentUserId(e.target.value)}
                >
                  <option value="">-- Belum ditautkan --</option>
                  {parentUsers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.email})
                    </option>
                  ))}
                </Select>
              </div>
            )}

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">Alamat Lengkap *</Label>
              <Textarea
                id="address"
                placeholder="RT/RW, Dukuh Gatak 2, Kelurahan Ngestirejo..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(cancelHref)}
              disabled={submitting}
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
                <>
                  <Save className="h-4 w-4" />
                  {isEdit ? "Simpan Perubahan" : "Simpan Data Balita"}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
