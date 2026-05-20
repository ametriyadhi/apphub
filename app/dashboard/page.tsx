import React from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { DashboardClient } from "@/components/dashboard-client";
import { HeroCard } from "@/components/hero-card";
import { ImpersonateSelector } from "@/components/impersonate-selector";
import { DashboardTopbar } from "@/components/dashboard-topbar";
import { getSystemSettings } from "@/lib/settings";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { category?: string; impersonate?: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const settings = await getSystemSettings();
  const isAdmin = session.user.role === "ADMIN";

  const impersonateId = searchParams.impersonate;
  let impersonatedUser = null;
  if (isAdmin && impersonateId) {
    impersonatedUser = await prisma.user.findUnique({
      where: { id: impersonateId },
    });
  }

  const activeRole = impersonatedUser ? impersonatedUser.role : session.user.role;
  const activeDept = impersonatedUser ? impersonatedUser.department : session.user.department;
  const activeCategory = searchParams.category ?? "Semua";

  const apps = await prisma.application.findMany({
    where: {
      isActive: true,
      OR:
        activeRole === "ADMIN"
          ? undefined
          : [
              { appRoles: { none: {} } },
              {
                appRoles: {
                  some: {
                    role: { name: activeRole },
                  },
                },
              },
            ],
    },
    include: {
      category: {
        select: { name: true },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  // Derive categories server-side for topbar + client
  const uniqueCategories = Array.from(
    new Set(apps.map((a) => a.category?.name).filter(Boolean) as string[])
  );
  const allCategories = ["Semua", ...uniqueCategories];

  const allUsers = isAdmin
    ? await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, name: true, role: true, email: true },
        orderBy: { name: "asc" },
      })
    : [];

  const displayName = impersonatedUser
    ? impersonatedUser.name
    : session.user.name ?? session.user.email ?? "User";

  return (
    <>
      {/* Sticky Topbar — visible on md+ only */}
      <DashboardTopbar
        categories={allCategories}
        activeCategory={activeCategory}
        appName={settings.appName}
        appLogo={settings.appLogo || ""}
        userName={displayName}
        userRole={activeRole}
        isAdmin={isAdmin}
        isImpersonating={!!impersonatedUser}
        originalAdminName={session.user.name ?? session.user.email ?? "Admin"}
        impersonateId={impersonateId}
      />

      <main
        style={{
          minHeight: "100vh",
          background: "var(--color-bg)",
        }}
      >
        <div className="dashboard-content">
          {/* Hero Card */}
          <div className="mb-4 md:mb-6">
            <HeroCard
              userName={displayName}
              userRole={activeRole}
              userDepartment={activeDept}
              isImpersonating={!!impersonatedUser}
              originalAdminName={session.user.name ?? session.user.email ?? "Admin"}
            />
          </div>

          {/* Impersonation Selector — admin only, all screen sizes */}
          {isAdmin && allUsers.length > 0 && (
            <div className="mb-4">
              <ImpersonateSelector users={allUsers} />
            </div>
          )}

          {/* Admin Promo Banner — mobile only (desktop topbar has ⚙️ Admin button) */}
          {isAdmin && !impersonatedUser && (
            <div className="promo-banner mb-5 animate-slide-up delay-200 md:hidden">
              <span style={{ fontSize: "24px" }}>⚙️</span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[13px]" style={{ color: "#0f172a" }}>
                  Admin Panel Aktif
                </p>
                <p className="text-[12px] mt-0.5" style={{ color: "#64748b" }}>
                  Kelola aplikasi, kategori, dan pengguna
                </p>
              </div>
              <a
                href="/admin"
                style={{
                  background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
                  color: "white",
                  fontSize: "12px",
                  fontWeight: 700,
                  padding: "6px 14px",
                  borderRadius: "100px",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                Buka →
              </a>
            </div>
          )}

          {/* Section Label — mobile only */}
          <p className="section-label animate-slide-up delay-300 md:hidden">Menu Navigasi</p>

          {/* Dashboard Client */}
          <DashboardClient
            apps={apps}
            initialCategory={activeCategory}
            categories={allCategories}
          />

          {/* Footer */}
          <footer className="mt-8 mb-6 md:mb-12 text-center animate-slide-up delay-500">
            <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
              {settings.copyrightText}
            </p>
          </footer>
        </div>
      </main>
    </>
  );
}
