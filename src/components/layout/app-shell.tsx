"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Baby,
  BookOpen,
  CalendarDays,
  ClipboardPlus,
  Database,
  FileBarChart2,
  HeartPulse,
  Home,
  LineChart,
  LogOut,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Syringe,
  UserCircle2,
  Users,
} from "lucide-react";
import { SmartPosyanduLogo } from "@/components/brand/logo";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, getRoleLabel } from "@/lib/utils";
import type { UserRole } from "@/types/database";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPaths?: string[];
  roles?: UserRole[];
}

const SIDEBAR_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  {
    label: "Data Balita",
    href: "/balita",
    icon: Baby,
    matchPaths: ["/balita"],
  },
  {
    label: "Pemeriksaan Balita",
    href: "/pemeriksaan",
    icon: ClipboardPlus,
    matchPaths: ["/pemeriksaan", "/pemeriksaan/balita"],
    roles: ["admin", "kader"],
  },
  {
    label: "Grafik Pertumbuhan",
    href: "/grafik-pertumbuhan",
    icon: LineChart,
    matchPaths: ["/grafik-pertumbuhan", "/pemeriksaan/grafik"],
  },
  {
    label: "Data Ibu Hamil",
    href: "/ibu-hamil",
    icon: HeartPulse,
    roles: ["admin", "kader"],
  },
  {
    label: "Pemeriksaan Ibu Hamil",
    href: "/pemeriksaan-ibu-hamil",
    icon: Activity,
    matchPaths: ["/pemeriksaan-ibu-hamil", "/pemeriksaan/ibu-hamil"],
    roles: ["admin", "kader"],
  },
  {
    label: "Data Imunisasi",
    href: "/imunisasi",
    icon: Syringe,
  },
  {
    label: "Jadwal Posyandu",
    href: "/jadwal",
    icon: CalendarDays,
  },
  {
    label: "Edukasi Kesehatan",
    href: "/edukasi",
    icon: BookOpen,
  },
  {
    label: "Laporan Posyandu",
    href: "/laporan",
    icon: FileBarChart2,
    roles: ["admin", "kader"],
  },
  {
    label: "Profil & Pengaturan",
    href: "/profil",
    icon: UserCircle2,
  },
];

const ADMIN_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  {
    label: "Data",
    href: "/data",
    icon: Database,
    matchPaths: ["/data", "/balita", "/ibu-hamil", "/imunisasi", "/edukasi"],
  },
  {
    label: "Laporan",
    href: "/laporan",
    icon: FileBarChart2,
    matchPaths: ["/laporan"],
  },
  { label: "Jadwal", href: "/jadwal", icon: CalendarDays },
  { label: "Admin", href: "/profil", icon: Users },
];

const KADER_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  {
    label: "Data",
    href: "/data",
    icon: Database,
    matchPaths: ["/data", "/balita", "/ibu-hamil", "/imunisasi", "/edukasi", "/laporan"],
  },
  {
    label: "Periksa",
    href: "/pemeriksaan",
    icon: ClipboardPlus,
    matchPaths: [
      "/pemeriksaan",
      "/pemeriksaan/balita",
      "/pemeriksaan/grafik",
      "/pemeriksaan/ibu-hamil",
      "/pemeriksaan-ibu-hamil",
      "/grafik-pertumbuhan",
    ],
  },
  { label: "Jadwal", href: "/jadwal", icon: CalendarDays },
  { label: "Profil", href: "/profil", icon: UserCircle2 },
];

const PARENT_BOTTOM_NAV: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  { label: "Anak Saya", href: "/balita", icon: Baby, matchPaths: ["/balita"] },
  {
    label: "Tumbuh",
    href: "/grafik-pertumbuhan",
    icon: LineChart,
    matchPaths: ["/grafik-pertumbuhan", "/imunisasi", "/edukasi"],
  },
  { label: "Jadwal", href: "/jadwal", icon: CalendarDays },
  { label: "Profil", href: "/profil", icon: UserCircle2 },
];

const ROLE_THEME: Record<
  UserRole,
  {
    pageBg: string;
    sidebarBg: string;
    sidebarHeaderBorder: string;
    navSectionLabel: string;
    activeNav: string;
    inactiveNav: string;
    activeIcon: string;
    inactiveIcon: string;
    bottomActiveText: string;
    bottomActivePill: string;
    headerBorder: string;
    roleBadgeClass: string;
    roleTitle: string;
    roleIcon: React.ComponentType<{ className?: string }>;
  }
> = {
  admin: {
    pageBg: "bg-slate-100/70",
    sidebarBg: "bg-slate-900 border-r border-slate-800 text-slate-100",
    sidebarHeaderBorder: "border-b border-slate-800",
    navSectionLabel: "text-slate-400",
    activeNav: "bg-indigo-600 text-white shadow-xs",
    inactiveNav: "text-slate-300 hover:bg-slate-800 hover:text-white",
    activeIcon: "text-white",
    inactiveIcon: "text-slate-400",
    bottomActiveText: "text-indigo-600",
    bottomActivePill: "bg-indigo-50",
    headerBorder: "border-b border-indigo-100 bg-white/95",
    roleBadgeClass: "border-indigo-200 bg-indigo-50 text-indigo-700",
    roleTitle: "Panel Administrator",
    roleIcon: ShieldCheck,
  },
  kader: {
    pageBg: "bg-emerald-50/30",
    sidebarBg: "bg-white border-r border-emerald-100 text-slate-900",
    sidebarHeaderBorder: "border-b border-emerald-100",
    navSectionLabel: "text-emerald-700/70",
    activeNav: "bg-emerald-50 text-emerald-700",
    inactiveNav: "text-slate-600 hover:bg-emerald-50/50 hover:text-slate-900",
    activeIcon: "text-emerald-600",
    inactiveIcon: "text-slate-400",
    bottomActiveText: "text-emerald-600",
    bottomActivePill: "bg-emerald-50",
    headerBorder: "border-b border-emerald-100 bg-white/95",
    roleBadgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    roleTitle: "Meja Layanan Kader",
    roleIcon: Stethoscope,
  },
  orang_tua: {
    pageBg: "bg-sky-50/40",
    sidebarBg: "bg-gradient-to-b from-white to-sky-50/60 border-r border-sky-100 text-slate-900",
    sidebarHeaderBorder: "border-b border-sky-100",
    navSectionLabel: "text-sky-700/70",
    activeNav: "bg-sky-50 text-sky-700 border border-sky-200/70",
    inactiveNav: "text-slate-600 hover:bg-sky-50/60 hover:text-slate-900",
    activeIcon: "text-sky-600",
    inactiveIcon: "text-slate-400",
    bottomActiveText: "text-sky-600",
    bottomActivePill: "bg-sky-50",
    headerBorder: "border-b border-sky-100 bg-white/95",
    roleBadgeClass: "border-sky-200 bg-sky-50 text-sky-700",
    roleTitle: "Buku KIA Keluarga",
    roleIcon: Baby,
  },
};

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  allowedRoles?: UserRole[];
}

export function AppShell({
  children,
  title,
  subtitle,
  allowedRoles,
}: AppShellProps) {
  const { user, loading, isDemoMode, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="text-sm font-medium text-slate-500">
            Memuat SMART POSYANDU...
          </p>
        </div>
      </div>
    );
  }

  const theme = ROLE_THEME[user.role];
  const RoleIcon = theme.roleIcon;
  const isAllowed = !allowedRoles || allowedRoles.includes(user.role);

  const visibleSidebar = SIDEBAR_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );
  const bottomNav =
    user.role === "admin"
      ? ADMIN_BOTTOM_NAV
      : user.role === "kader"
      ? KADER_BOTTOM_NAV
      : PARENT_BOTTOM_NAV;

  const isNavActive = (item: NavItem) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPaths) {
      return item.matchPaths.some(
        (p) => pathname === p || pathname.startsWith(`${p}/`)
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <div className={cn("min-h-screen text-slate-900", theme.pageBg)}>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col",
          theme.sidebarBg
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center px-5",
            theme.sidebarHeaderBorder
          )}
        >
          <SmartPosyanduLogo
            className={user.role === "admin" ? "[&_span]:text-white [&_p]:text-slate-400" : ""}
          />
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold bg-black/5">
            <RoleIcon className="h-4 w-4 shrink-0" />
            <span>{theme.roleTitle}</span>
          </div>

          <p
            className={cn(
              "px-3 pb-2 text-[10px] font-bold uppercase tracking-wider",
              theme.navSectionLabel
            )}
          >
            {user.role === "orang_tua" ? "Menu Keluarga" : "Menu Pelayanan"}
          </p>
          <nav className="space-y-1">
            {visibleSidebar.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    active ? theme.activeNav : theme.inactiveNav
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      active ? theme.activeIcon : theme.inactiveIcon
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div
          className={cn(
            "p-4",
            user.role === "admin"
              ? "border-t border-slate-800"
              : "border-t border-slate-100"
          )}
        >
          <div
            className={cn(
              "rounded-xl p-3",
              user.role === "admin" ? "bg-slate-800/80" : "bg-slate-50"
            )}
          >
            <p
              className={cn(
                "truncate text-xs font-bold",
                user.role === "admin" ? "text-white" : "text-slate-800"
              )}
            >
              {user.full_name}
            </p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <Badge className={cn("text-[10px]", theme.roleBadgeClass)}>
                {getRoleLabel(user.role)}
              </Badge>
              <button
                type="button"
                onClick={() => signOut()}
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-semibold",
                  user.role === "admin"
                    ? "text-rose-400 hover:text-rose-300"
                    : "text-red-600 hover:text-red-700"
                )}
                title="Keluar dari aplikasi"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64">
        {/* Top Mobile/Tablet Header */}
        <header
          className={cn(
            "no-print sticky top-0 z-20 backdrop-blur-md",
            theme.headerBorder
          )}
        >
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5 lg:hidden">
              <SmartPosyanduLogo />
            </div>

            <div className="hidden lg:flex lg:items-center lg:gap-2">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-semibold text-slate-600">
                Dukuh Gatak 2, Kel. Ngestirejo, Kapanewon Tanjungsari, Kab. Gunungkidul
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isDemoMode && (
                <Badge variant="warning" className="text-[10px]">
                  Demo
                </Badge>
              )}
              <Badge className={cn("text-[10px] sm:text-[11px]", theme.roleBadgeClass)}>
                <RoleIcon className="mr-1 h-3 w-3" />
                {getRoleLabel(user.role)}
              </Badge>
              <Link
                href="/profil"
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold lg:hidden",
                  theme.roleBadgeClass
                )}
                aria-label="Profil Pengguna"
              >
                {user.full_name.charAt(0).toUpperCase()}
              </Link>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto max-w-5xl px-4 pb-24 pt-4 sm:px-6 lg:pb-10 lg:pt-6">
          {title && (
            <div className="mb-4 sm:mb-6">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {!isAllowed ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-amber-600" />
              <h2 className="mt-3 text-base font-bold text-slate-900">
                Akses Terbatas
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Halaman ini hanya dapat diakses oleh Kader Posyandu atau Admin.
              </p>
              <Button asChild className="mt-4">
                <Link href="/">Kembali ke Beranda</Link>
              </Button>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Utama"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {bottomNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors",
                  active
                    ? theme.bottomActiveText
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                    active ? theme.bottomActivePill : "bg-transparent"
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="truncate max-w-[68px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
