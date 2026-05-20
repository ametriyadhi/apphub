"use client";

import { usePathname, useSearchParams } from "next/navigation";

type BottomNavProps = {
  isAdmin?: boolean;
};

const HomeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const AppsIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="2" />
    <rect x="14" y="3" width="7" height="7" rx="2" />
    <rect x="3" y="14" width="7" height="7" rx="2" />
    <rect x="14" y="14" width="7" height="7" rx="2" />
  </svg>
);

const SearchIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const ProfileIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const PlusIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const AdminIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export function BottomNav({ isAdmin }: BottomNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const hasCategory = searchParams ? searchParams.has("category") : false;
  const isHome = pathname === "/dashboard" && !hasCategory;
  const isApps = pathname === "/dashboard" && hasCategory;
  const isProfile = false;

  return (
    <nav className="bottom-nav">
      {/* Beranda */}
      <a
        href="/dashboard"
        className={`bottom-nav-item ${isHome ? "active" : ""}`}
        id="nav-beranda"
      >
        <HomeIcon />
        <span>Beranda</span>
      </a>

      {/* Cari */}
      <a
        href="/dashboard#search"
        className="bottom-nav-item"
        id="nav-cari"
      >
        <SearchIcon />
        <span>Cari</span>
      </a>

      {/* FAB Center */}
      {isAdmin ? (
        <a
          href="/admin/apps/create"
          className="fab-btn"
          title="Tambah Aplikasi"
          id="nav-fab-add"
        >
          <PlusIcon />
        </a>
      ) : (
        <a
          href="/dashboard"
          className="fab-btn"
          title="Beranda"
          id="nav-fab-home"
        >
          <AppsIcon />
        </a>
      )}

      {/* Admin Panel (hanya jika admin) */}
      {isAdmin ? (
        <a
          href="/admin"
          className={`bottom-nav-item ${pathname.startsWith("/admin") ? "active" : ""}`}
          id="nav-admin"
        >
          <AdminIcon />
          <span>Admin</span>
        </a>
      ) : (
        <a
          href="/dashboard"
          className="bottom-nav-item"
          id="nav-apps"
        >
          <AppsIcon />
          <span>Apps</span>
        </a>
      )}

      {/* Profil */}
      <a
        href="/dashboard"
        className={`bottom-nav-item ${isProfile ? "active" : ""}`}
        id="nav-profil"
      >
        <ProfileIcon />
        <span>Profil</span>
      </a>
    </nav>
  );
}
