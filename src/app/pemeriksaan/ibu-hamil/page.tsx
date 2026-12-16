"use client";
import { Suspense } from "react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function Redirector() {
  const router = useRouter();
  const params = useSearchParams();
  const motherId = params.get("motherId");
  useEffect(() => {
    router.replace(
      motherId ? `/pemeriksaan-ibu-hamil?motherId=${motherId}` : "/pemeriksaan-ibu-hamil"
    );
  }, [router, motherId]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-emerald-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
    </div>
  );
}

export default function PemeriksaanIbuHamilPage() {
  return (
    <Suspense fallback={null}>
      <Redirector />
    </Suspense>
  );
}
