import { cn } from "@/lib/utils";

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export function SmartPosyanduLogo({ compact = false, className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-emerald-600 to-sky-600 shadow-sm">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-white"
          aria-hidden="true"
        >
          {/* Daun pertumbuhan & hati kesehatan anak */}
          <path
            d="M18 30C18 30 7 23.2 7 14.5C7 10.9 9.8 8 13.3 8C15.4 8 17.2 9.1 18 10.7C18.8 9.1 20.6 8 22.7 8C26.2 8 29 10.9 29 14.5C29 23.2 18 30 18 30Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18 13V23M13 18H23"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tracking-tight text-slate-900">
              SMART <span className="text-emerald-600">POSYANDU</span>
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-500">
            Dukuh Gatak 2 • Ngestirejo
          </p>
        </div>
      )}
    </div>
  );
}
