"use client";
// Alias route untuk /pemeriksaan/balita → me-render ulang konten PemeriksaanPage
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function Redirector() {
  const router = useRouter();
  const params = useSearchParams();
  const childId = params.get("childId");
  useEffect(() => {
    router.replace(childId ? `/pemeriksaan?childId=${childId}` : "/pemeriksaan");
  }, [router, childId]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-emerald-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
    </div>
  );
}

export default function PemeriksaanBalitaPage() {
  return (
    <Suspense fallback={null}>
      <Redirector />
    </Suspense>
  );
}
