import React from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { DashboardClient } from "@/components/dashboard-client";
import { HeroCard } from "@/components/hero-card";
import { ImpersonateSelector } from "@/components/impersonate-selector";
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

  const allUsers = isAdmin
    ? await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, name: true, role: true, email: true },
        orderBy: { name: "asc" },
      })
    : [];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--color-bg)",
        maxWidth: "480px",
        margin: "0 auto",
      }}
    >
      {/* Scrollable content */}
      <div className="page-content" style={{ padding: "16px 16px 0" }}>
        {/* Hero Card */}
        <div className="mb-4">
          <HeroCard
            userName={impersonatedUser ? impersonatedUser.name : (session.user.name ?? session.user.email ?? "User")}
            userRole={activeRole}
            userDepartment={activeDept}
            isImpersonating={!!impersonatedUser}
            originalAdminName={session.user.name ?? session.user.email ?? "Admin"}
          />
        </div>

        {/* Impersonation Selector for Admin */}
        {isAdmin && allUsers.length > 0 && (
          <div className="mb-4">
            <ImpersonateSelector users={allUsers} />
          </div>
        )}

        {/* Promo / Info Banner */}
        {isAdmin && (
          <div className="promo-banner mb-5 animate-slide-up delay-200">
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

        {/* Section: Navigasi Aplikasi */}
        <p className="section-label animate-slide-up delay-300">Menu Navigasi</p>

        {/* Dashboard Client: search + filter + grid */}
        <DashboardClient
          apps={apps}
          initialCategory={searchParams.category ?? "Semua"}
        />

        {/* Footer Branding */}
        <footer className="mt-8 mb-24 text-center animate-slide-up delay-500">
          <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
            {settings.copyrightText}
          </p>
        </footer>
      </div>

    </main>
  );
}

