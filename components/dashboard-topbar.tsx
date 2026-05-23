"use client";

import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";

type DashboardTopbarProps = {
  categories: string[];
  activeCategory: string;
  appName: string;
  appLogo: string;
  userName: string;
  userRole: string;
  isAdmin: boolean;
  isImpersonating: boolean;
  originalAdminName: string;
  impersonateId?: string;
};

export function DashboardTopbar({
  categories,
  activeCategory,
  appName,
  appLogo,
  userName,
  userRole,
  isAdmin,
  isImpersonating,
  originalAdminName,
  impersonateId,
}: DashboardTopbarProps) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const initials = userName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const handleCategoryClick = (cat: string) => {
    const params = new URLSearchParams();
    if (cat !== "Semua") params.set("category", cat);
    if (impersonateId) params.set("impersonate", impersonateId);
    const qs = params.toString();
    router.push(`/dashboard${qs ? `?${qs}` : ""}`);
  };

  return (
    <header className={`dashboard-topbar${scrolled ? " scrolled" : ""}`}>
      {/* Left: Brand */}
      <a href="/dashboard" className="topbar-brand" style={{ textDecoration: "none" }}>
        {appLogo ? (
          <img
            src={appLogo}
            alt={appName}
            style={{ width: 32, height: 32, objectFit: "contain", borderRadius: 8, flexShrink: 0 }}
          />
        ) : (
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              color: "white",
              fontWeight: 900,
              flexShrink: 0,
            }}
          >
            ⚡
          </div>
        )}
        <span className="topbar-brand-name">{appName}</span>
        {isImpersonating && (
          <span
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.28)",
              borderRadius: 100,
              padding: "2px 8px",
              fontSize: 11,
              fontWeight: 700,
              color: "#ef4444",
              whiteSpace: "nowrap",
            }}
          >
            ⚠️ Simulasi
          </span>
        )}
      </a>

      {/* Center: Category Tabs */}
      <nav className="topbar-nav" aria-label="Kategori Aplikasi">
        {categories.map((cat) => (
          <button
            key={cat}
            id={`topbar-cat-${cat.toLowerCase().replace(/\s+/g, "-")}`}
            onClick={() => handleCategoryClick(cat)}
            className={`topbar-nav-item${activeCategory === cat ? " active" : ""}`}
          >
            {cat}
          </button>
        ))}
      </nav>

      {/* Right: Actions */}
      <div className="topbar-actions">
        {isAdmin && !isImpersonating && (
          <a href="/admin" className="topbar-admin-btn">
            ⚙️ Admin
          </a>
        )}
        <a 
          href={process.env.NEXT_PUBLIC_SHOWCASE_URL || "https://showcaseapp.ametriyadhi.com"} 
          target="_blank" 
          rel="noopener noreferrer"
          className="topbar-admin-btn"
          style={{ background: "rgba(14, 165, 233, 0.1)", color: "#0ea5e9", borderColor: "rgba(14, 165, 233, 0.2)" }}
        >
          ✨ Showcase
        </a>
        {isImpersonating && (
          <a href="/dashboard" className="topbar-reset-btn">
            ✕ Reset
          </a>
        )}

        <div className="topbar-user">
          <div className="topbar-avatar">{initials}</div>
          <div className="topbar-user-info">
            <span className="topbar-user-name">{userName.split(" ")[0]}</span>
            <span className="topbar-user-role">{userRole}</span>
          </div>
        </div>

        <button
          id="topbar-logout-btn"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="topbar-logout-btn"
          title="Keluar / Logout"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>
    </header>
  );
}
