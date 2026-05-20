"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import { getBrandingSettings } from "@/lib/actions";

const HomeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const DashboardIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

const AddAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="3" />
    <line x1="12" y1="8" x2="12" y2="14" />
    <line x1="9" y1="11" x2="15" y2="11" />
  </svg>
);

const TagsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const adminMenu = [
  { label: "User Dashboard", icon: HomeIcon, href: "/dashboard" },
  { label: "Overview", icon: DashboardIcon, href: "/admin" },
  { label: "Tambah Aplikasi", icon: AddAppIcon, href: "/admin/apps/create" },
  { label: "Kategori", icon: TagsIcon, href: "/admin/categories" },
  { label: "Kelola User", icon: UsersIcon, href: "/admin/users" },
  { label: "Role Access", icon: ShieldIcon, href: "/admin/roles" },
  { label: "Pengaturan Branding", icon: SettingsIcon, href: "/admin/branding" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [branding, setBranding] = useState({ appName: "AppHub", appLogo: "" });

  useEffect(() => {
    getBrandingSettings()
      .then((settings) => {
        if (settings) {
          setBranding({ appName: settings.appName, appLogo: settings.appLogo });
        }
      })
      .catch((err) => console.error("Gagal memuat branding sidebar:", err));
  }, []);

  const isLinkActive = (item: typeof adminMenu[0]) => {
    if (item.href === "/admin") {
      return pathname === "/admin" || (pathname.startsWith("/admin/apps/") && !pathname.includes("/create"));
    }
    return pathname.startsWith(item.href);
  };

  return (
    <>
      {/* Mobile: bottom right floating dropdown */}
      <details className="fixed right-6 bottom-6 z-50 lg:hidden">
        <summary
          style={{
            display: "flex",
            cursor: "pointer",
            listStyle: "none",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, #1e40af, #2563eb)",
            padding: "10px 16px",
            borderRadius: "14px",
            fontSize: "13px",
            fontWeight: 700,
            color: "white",
            boxShadow: "0 6px 20px rgba(37,99,235,0.35)",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            Admin
          </span>
        </summary>

        <div
          style={{
            position: "absolute",
            bottom: "54px",
            right: 0,
            width: "240px",
            background: "linear-gradient(180deg, #0f172a, #1e293b)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "20px",
            padding: "16px",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}
        >
          <div style={{ marginBottom: "16px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                marginBottom: "8px",
                overflow: "hidden",
              }}
            >
              {branding.appLogo ? (
                <img src={branding.appLogo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain", padding: "4px" }} />
              ) : (
                "⚡"
              )}
            </div>
            <p style={{ color: "white", fontWeight: 800, fontSize: "15px" }}>{branding.appName} Admin</p>
            <p style={{ color: "#64748b", fontSize: "12px" }}>Kelola portal aplikasi</p>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {adminMenu.map((item) => {
              const Icon = item.icon;
              const active = isLinkActive(item);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  className={active ? "admin-nav-item active" : "admin-nav-item"}
                >
                  <Icon />
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "12px 0 8px 0" }} />

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              borderRadius: "10px",
              padding: "8px 12px",
              fontSize: "13px",
              fontWeight: 700,
              color: "#ef4444",
              cursor: "pointer",
              width: "100%",
              transition: "all 0.2s ease",
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.15)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.08)";
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Keluar / Logout
          </button>
        </div>
      </details>

      {/* Desktop: sidebar */}
      <aside className="admin-sidebar hidden lg:flex">
        {/* Brand */}
        <div style={{ marginBottom: "32px", padding: "0 8px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
              borderRadius: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              marginBottom: "12px",
              boxShadow: "0 6px 20px rgba(37,99,235,0.4)",
              overflow: "hidden",
            }}
          >
            {branding.appLogo ? (
              <img src={branding.appLogo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain", padding: "4px" }} />
            ) : (
              "⚡"
            )}
          </div>
          <h1 style={{ color: "white", fontSize: "18px", fontWeight: 900, marginBottom: "2px" }}>
            {branding.appName}
          </h1>
          <p style={{ color: "#475569", fontSize: "12px", fontWeight: 600 }}>Admin Panel</p>
        </div>

        {/* Divider */}
        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", marginBottom: "16px" }} />

        {/* Nav */}
        <nav style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
          {adminMenu.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item);
            return (
              <a
                key={item.label}
                href={item.href}
                className={active ? "admin-nav-item active" : "admin-nav-item"}
              >
                <Icon />
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Logout Button */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            borderRadius: "12px",
            padding: "10px 16px",
            fontSize: "14px",
            fontWeight: 700,
            color: "#ef4444",
            cursor: "pointer",
            width: "100%",
            transition: "all 0.2s ease",
            marginBottom: "16px",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.15)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(239, 68, 68, 0.35)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(239, 68, 68, 0.08)";
            (e.currentTarget as HTMLElement).style.borderColor = "rgba(239, 68, 68, 0.2)";
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Keluar / Logout
        </button>

        {/* Footer */}
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            borderRadius: "14px",
            padding: "12px",
            marginTop: "auto",
          }}
        >
          <p style={{ color: "#475569", fontSize: "11px", fontWeight: 600 }}>{branding.appName} v2.0</p>
          <p style={{ color: "#334155", fontSize: "11px" }}>Internal Use Only</p>
        </div>
      </aside>
    </>
  );
}
