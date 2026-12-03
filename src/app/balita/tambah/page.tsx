"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChildForm } from "@/components/children/child-form";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";

export default function AddChildPage() {
  return (
    <AppShell
      title="Tambah Data Balita"
      subtitle="Daftarkan peserta balita baru Posyandu Dukuh Gatak 2"
      allowedRoles={["admin", "kader"]}
    >
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/balita">
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Balita
          </Link>
        </Button>

        <ChildForm />
      </div>
    </AppShell>
  );
}
