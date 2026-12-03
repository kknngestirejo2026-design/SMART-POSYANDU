import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SMART POSYANDU — Dukuh Gatak 2, Kelurahan Ngestirejo",
  description:
    "Sistem Informasi dan Monitoring Pelayanan Posyandu Dukuh Gatak 2, Kelurahan Ngestirejo, Kapanewon Tanjungsari, Kabupaten Gunungkidul.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#059669",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
