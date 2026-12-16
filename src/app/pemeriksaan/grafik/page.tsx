"use client";
import { Suspense } from "react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function Redirector() {
  const router = useRouter();
  const params = useSearchParams();
  const childId = params.get("childId");
  useEffect(() => {
    router.replace(childId ? `/grafik-pertumbuhan?childId=${childId}` : "/grafik-pertumbuhan");
  }, [router, childId]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-emerald-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
    </div>
  );
}

export default function PemeriksaanGrafikPage() {
  return (
    <Suspense fallback={null}>
      <Redirector />
    </Suspense>
  );
}
