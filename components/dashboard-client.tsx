"use client";
import { useMemo, useState, useEffect } from "react";
import { AppIcon } from "@/components/app-icon";
import { logClick } from "@/lib/actions";

type AppItem = {
  id: string;
  name: string;
  description: string | null;
  url: string;
  iconUrl: string | null;
  iconName: string | null;
  color: string | null;
  category: { name: string } | null;
  openInNewTab: boolean;
};

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const ExternalLinkIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

// Color map: tailwind class → hex for non-tailwind usage
const COLOR_MAP: Record<string, string> = {
  "bg-blue-600": "#2563eb",
  "bg-emerald-600": "#059669",
  "bg-orange-500": "#f97316",
  "bg-violet-600": "#7c3aed",
  "bg-rose-600": "#e11d48",
  "bg-slate-900": "#0f172a",
  "bg-yellow-500": "#eab308",
};

function getColorHex(twClass: string | null): string {
  if (!twClass) return "#2563eb";
  return COLOR_MAP[twClass] ?? "#2563eb";
}

export function DashboardClient({
  apps,
  initialCategory = "Semua",
  categories,
}: {
  apps: AppItem[];
  initialCategory?: string;
  categories: string[];
}) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(initialCategory);

  // Sync with topbar URL-driven category changes
  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filtered = useMemo(
    () =>
      apps.filter((app) => {
        const matchQ = `${app.name} ${app.description ?? ""}`
          .toLowerCase()
          .includes(q.toLowerCase());
        const matchCat =
          category === "Semua" || app.category?.name === category;
        return matchQ && matchCat;
      }),
    [apps, q, category]
  );

  const handleAppClick = (appId: string) => {
    logClick(appId).catch((err) => {
      console.error("Failed to log click:", err);
    });
  };

  return (
    <div className="animate-fade-in">
      {/* Search bar */}
      <div className="search-bar mb-5" id="search">
        <span className="search-icon">
          <SearchIcon />
        </span>
        <input
          id="app-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari aplikasi..."
          className="search-input"
        />
      </div>

      {/* Category pills — mobile only, topbar handles desktop */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-6 md:hidden">
        {categories.map((c) => (
          <button
            key={c}
            id={`cat-${c.toLowerCase().replace(/\s+/g, "-")}`}
            onClick={() => setCategory(c)}
            className={`category-pill ${category === c ? "active" : "inactive"}`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="stat-card-blue animate-slide-up delay-100">
          <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-1">
            Total Aplikasi
          </p>
          <p className="text-white text-3xl font-black">{apps.length}</p>
        </div>
        <div className="stat-card animate-slide-up delay-200">
          <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "#94a3b8" }}>
            {category === "Semua" ? "Semua Kategori" : category}
          </p>
          <p className="text-3xl font-black" style={{ color: "#0f172a" }}>{filtered.length}</p>
        </div>
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <p className="section-label">Menu Aplikasi</p>
        {filtered.length > 0 && (
          <span className="text-xs font-semibold" style={{ color: "#94a3b8" }}>
            {filtered.length} tersedia
          </span>
        )}
      </div>

      {/* App Grid — responsive columns */}
      {filtered.length === 0 ? (
        <div
          className="rounded-[20px] p-8 text-center animate-scale-in"
          style={{ background: "white", border: "1px solid #e2e8f0" }}
        >
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-bold" style={{ color: "#0f172a" }}>Aplikasi tidak ditemukan</p>
          <p className="text-sm mt-1" style={{ color: "#94a3b8" }}>
            Coba ubah kata kunci atau kategori
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 md:grid-cols-6 md:gap-4 lg:grid-cols-8 xl:grid-cols-10">
          {filtered.map((app, idx) => {
            const colorHex = getColorHex(app.color);
            return (
              <a
                key={app.id}
                id={`app-${app.id}`}
                href={app.url}
                target={app.openInNewTab ? "_blank" : "_self"}
                rel="noreferrer"
                className="app-card animate-slide-up"
                style={{ animationDelay: `${Math.min(idx * 0.04, 0.4)}s`, opacity: 0 }}
                title={app.name}
                onClick={() => handleAppClick(app.id)}
              >
                {/* Icon */}
                <div
                  className="app-icon-wrap"
                  style={{ background: `${colorHex}18` }}
                >
                  {app.iconUrl ? (
                    <img
                      src={app.iconUrl}
                      alt={app.name}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <AppIcon
                      name={app.iconName}
                      className="w-7 h-7"
                      style={{ color: colorHex }}
                    />
                  )}
                </div>

                {/* Name */}
                <p
                  className="text-[12px] font-bold leading-tight text-center"
                  style={{ color: "#0f172a" }}
                >
                  {app.name}
                </p>
              </a>
            );
          })}
        </div>
      )}

      {/* App Detail Cards */}
      {filtered.length > 0 && (
        <div className="mt-8">
          <p className="section-label mb-4">Detail Aplikasi</p>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((app, idx) => {
              const colorHex = getColorHex(app.color);
              return (
                <a
                  key={`detail-${app.id}`}
                  href={app.url}
                  target={app.openInNewTab ? "_blank" : "_self"}
                  rel="noreferrer"
                  onClick={() => handleAppClick(app.id)}
                  className="animate-slide-up"
                  style={{
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "20px",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                    textDecoration: "none",
                    color: "inherit",
                    transition: "all 0.2s ease",
                    animationDelay: `${Math.min(idx * 0.05, 0.5)}s`,
                    opacity: 0,
                    boxShadow: "var(--shadow-card)",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 32px rgba(37, 99, 235, 0.15)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                    (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-card)";
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "14px",
                        background: `${colorHex}18`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {app.iconUrl ? (
                        <img src={app.iconUrl} alt={app.name} className="w-7 h-7 object-contain" />
                      ) : (
                        <AppIcon name={app.iconName} className="w-6 h-6" style={{ color: colorHex }} />
                      )}
                    </div>
                    <span style={{ color: "#cbd5e1" }}>
                      <ExternalLinkIcon />
                    </span>
                  </div>

                  <div>
                    <p
                      className="text-[11px] font-bold uppercase tracking-wider mb-1"
                      style={{ color: colorHex }}
                    >
                      {app.category?.name ?? "General"}
                    </p>
                    <h4 className="font-bold text-[15px]" style={{ color: "#0f172a" }}>
                      {app.name}
                    </h4>
                    {app.description && (
                      <p
                        className="text-[13px] mt-1 line-clamp-2 leading-relaxed"
                        style={{ color: "#64748b" }}
                      >
                        {app.description}
                      </p>
                    )}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
