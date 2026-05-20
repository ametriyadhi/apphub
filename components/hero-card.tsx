"use client";

import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";

type HeroCardProps = {
  userName: string;
  userRole: string;
  userDepartment?: string | null;
  isImpersonating?: boolean;
  originalAdminName?: string;
};

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return "Selamat Pagi";
  if (hour >= 12 && hour < 15) return "Selamat Siang";
  if (hour >= 15 && hour < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function getGreetingEmoji(hour: number) {
  if (hour >= 5 && hour < 12) return "☀️";
  if (hour >= 12 && hour < 15) return "🌤️";
  if (hour >= 15 && hour < 18) return "🌅";
  return "🌙";
}

export function HeroCard({
  userName,
  userRole,
  userDepartment,
  isImpersonating,
  originalAdminName,
}: HeroCardProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hour = now?.getHours() ?? 10;
  const greeting = getGreeting(hour);
  const emoji = getGreetingEmoji(hour);

  const dateStr = now
    ? `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`
    : "—";

  const timeStr = now
    ? now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB"
    : "—";

  const dayStr = now ? DAYS[now.getDay()] : "—";

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const deptCode = userDepartment
    ? userDepartment.toUpperCase().replace(/\s+/g, "-").substring(0, 10)
    : userRole.toUpperCase();

  return (
    <div
      className="hero-gradient rounded-[28px] md:rounded-[32px] p-6 md:p-8 animate-slide-down"
      style={{ boxShadow: "var(--shadow-hero)" }}
    >
      {/* ===== MOBILE LAYOUT ===== */}
      <div className="md:hidden">
        {/* Top row: name + avatar */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-white/70 text-[13px] font-semibold mb-1">
              {greeting} {emoji}
            </p>
            <h2 className="text-white text-[26px] font-black leading-tight">
              {userName.split(" ")[0]}
            </h2>
            <span className="badge badge-white mt-2 inline-block">{userRole}</span>
          </div>

          {/* Avatar & Logout */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-14 h-14 rounded-[18px] flex items-center justify-center text-lg font-black text-white"
                style={{
                  background: "rgba(255,255,255,0.2)",
                  border: "2px solid rgba(255,255,255,0.35)",
                  backdropFilter: "blur(8px)",
                }}
              >
                {initials}
              </div>
              <span className="text-white/60 text-[10px] font-semibold">Profil</span>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              title="Keluar / Logout"
              style={{
                background: "rgba(239, 68, 68, 0.2)",
                border: "1px solid rgba(255, 255, 255, 0.25)",
                borderRadius: "16px",
                width: "44px",
                height: "44px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.45)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.2)";
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Info row */}
        <div
          className="grid grid-cols-3 gap-2 rounded-[18px] p-3"
          style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.18)" }}
        >
          <div>
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Hari</p>
            <p className="text-white text-[13px] font-bold">{dayStr}</p>
          </div>
          <div className="border-l border-white/20 pl-2">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">Waktu</p>
            <p className="text-white text-[13px] font-bold">{timeStr}</p>
          </div>
          <div className="border-l border-white/20 pl-2">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-1">
              {userDepartment ? "Divisi" : "Role"}
            </p>
            <p className="text-white text-[13px] font-bold truncate">{deptCode}</p>
          </div>
        </div>

        {/* Date strip */}
        <p className="text-white/50 text-[11px] font-semibold mt-3 text-center">{dateStr}</p>
      </div>

      {/* ===== DESKTOP LAYOUT (md+) — horizontal ===== */}
      <div className="hidden md:flex md:items-center md:gap-8">
        {/* Left: Greeting + Name + Role */}
        <div className="flex-1">
          <p className="text-white/70 text-[13px] font-semibold mb-2">
            {greeting} {emoji}
          </p>
          <h2 className="text-white text-[36px] font-black leading-tight tracking-tight">
            {userName.split(" ")[0]}
          </h2>
          <p className="text-white/60 text-[14px] font-medium mt-1">{userName.split(" ").slice(1).join(" ") || ""}</p>
          <div className="flex items-center gap-3 mt-3">
            <span className="badge badge-white">{userRole}</span>
            {userDepartment && (
              <span
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  borderRadius: 100,
                  padding: "4px 12px",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.8)",
                }}
              >
                {userDepartment}
              </span>
            )}
          </div>
        </div>

        {/* Center: Info grid */}
        <div
          className="grid grid-cols-3 gap-4 rounded-[20px] p-4 flex-1"
          style={{
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.18)",
            minWidth: 0,
          }}
        >
          <div>
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Hari</p>
            <p className="text-white text-[16px] font-black">{dayStr}</p>
          </div>
          <div className="border-l border-white/20 pl-4">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Waktu</p>
            <p className="text-white text-[16px] font-black">{timeStr}</p>
          </div>
          <div className="border-l border-white/20 pl-4">
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mb-2">Tanggal</p>
            <p className="text-white text-[14px] font-black leading-tight">{dateStr.split(",")[1]?.trim() ?? dateStr}</p>
          </div>
        </div>

        {/* Right: Avatar + Logout */}
        <div className="flex flex-col items-center gap-3 flex-shrink-0">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 20,
              background: "rgba(255,255,255,0.2)",
              border: "2px solid rgba(255,255,255,0.35)",
              backdropFilter: "blur(8px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontWeight: 900,
              color: "white",
              letterSpacing: "1px",
            }}
          >
            {initials}
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            title="Keluar / Logout"
            style={{
              background: "rgba(239, 68, 68, 0.18)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              borderRadius: "12px",
              padding: "6px 14px",
              fontSize: "12px",
              fontWeight: 700,
              color: "white",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.18)";
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Keluar
          </button>
        </div>
      </div>

      {/* ===== Simulation Indicator (all screens) ===== */}
      {isImpersonating && (
        <div
          style={{
            background: "rgba(239, 68, 68, 0.25)",
            border: "1px dashed rgba(255, 255, 255, 0.4)",
            borderRadius: "14px",
            padding: "10px 12px",
            marginTop: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <span className="text-[12px] font-bold text-white flex items-center gap-1">
            <span>⚠️</span> Mode Simulasi Aktif ({originalAdminName})
          </span>
          <a
            href="/dashboard"
            style={{
              background: "white",
              color: "#dc2626",
              borderRadius: "8px",
              padding: "4px 10px",
              fontSize: "11px",
              fontWeight: 800,
              textDecoration: "none",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#fecaca";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "white";
            }}
          >
            Reset
          </a>
        </div>
      )}
    </div>
  );
}
