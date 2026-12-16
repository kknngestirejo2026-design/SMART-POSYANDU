"use client";
// Redirect ke beranda (/) yang sudah berfungsi sebagai dashboard utama
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return null;
}
