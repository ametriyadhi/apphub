import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { LogoutButton } from "@/components/session-button";

const statConfig = [
  { label: "Aplikasi", icon: "🖥️", color: "#2563eb", bg: "rgba(37,99,235,0.08)" },
  { label: "Kategori", icon: "🏷️", color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
  { label: "Pengguna", icon: "👥", color: "#059669", bg: "rgba(5,150,105,0.08)" },
  { label: "Total Klik", icon: "🖱️", color: "#ea580c", bg: "rgba(234,88,12,0.08)" },
];

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [apps, appCount, categoryCount, userCount, clickCount] = await Promise.all([
    prisma.application.findMany({
      include: {
        category: true,
        appRoles: { include: { role: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.application.count(),
    prisma.category.count(),
    prisma.user.count(),
    prisma.appClickLog.count(),
  ]);

  const statValues = [appCount, categoryCount, userCount, clickCount];

  return (
    <main style={{ display: "flex", minHeight: "100vh", background: "#f0f4ff" }}>
      <AdminSidebar />

      <section style={{ flex: 1, padding: "28px 32px", overflow: "auto" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" }}>
          <div>
            <p style={{ fontSize: "12px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#2563eb", marginBottom: "4px" }}>
              Admin Panel
            </p>
            <h1 style={{ fontSize: "26px", fontWeight: 900, color: "#0f172a", lineHeight: 1.2 }}>
              Kelola Portal Aplikasi
            </h1>
            <p style={{ fontSize: "14px", color: "#64748b", marginTop: "4px" }}>
              Halo, <strong>{session.user.name ?? session.user.email}</strong> — selamat datang kembali 👋
            </p>
          </div>
          <LogoutButton />
        </div>

        {/* Stat Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          {statConfig.map((stat, i) => (
            <div
              key={stat.label}
              style={{
                background: "white",
                borderRadius: "20px",
                padding: "20px",
                boxShadow: "0 4px 24px rgba(30,64,175,0.08)",
                border: "1px solid #e2e8f0",
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  background: stat.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "22px",
                }}
              >
                {stat.icon}
              </div>
              <div>
                <p style={{ fontSize: "12px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {stat.label}
                </p>
                <p style={{ fontSize: "32px", fontWeight: 900, color: "#0f172a", lineHeight: 1.1 }}>
                  {statValues[i]}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Apps Table */}
        <div
          style={{
            background: "white",
            borderRadius: "24px",
            boxShadow: "0 4px 24px rgba(30,64,175,0.08)",
            border: "1px solid #e2e8f0",
            overflow: "hidden",
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "20px 24px",
              borderBottom: "1px solid #f1f5f9",
            }}
          >
            <div>
              <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#0f172a" }}>
                Aplikasi Terdaftar
              </h2>
              <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "2px" }}>
                {appCount} aplikasi tersedia
              </p>
            </div>
            <a
              href="/admin/apps/create"
              style={{
                background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                color: "white",
                padding: "10px 20px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 16px rgba(37,99,235,0.3)",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span>+</span> Tambah Aplikasi
            </a>
          </div>

          {/* Table rows */}
          <div>
            {/* Column headers */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 140px 90px 1fr 100px",
                padding: "10px 24px",
                background: "#f8fafc",
                borderBottom: "1px solid #f1f5f9",
              }}
            >
              {["Nama Aplikasi", "Kategori", "Status", "URL", "Aksi"].map((h) => (
                <p key={h} style={{ fontSize: "11px", fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {h}
                </p>
              ))}
            </div>

            {apps.map((app) => (
              <div
                key={app.id}
                className="admin-table-row"
                style={{ gridTemplateColumns: "1fr 140px 90px 1fr 100px" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: "rgba(37,99,235,0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "16px",
                      flexShrink: 0,
                    }}
                  >
                    🖥️
                  </div>
                  <span style={{ fontWeight: 700, fontSize: "14px", color: "#0f172a" }}>
                    {app.name}
                  </span>
                </div>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "4px 10px",
                    borderRadius: "100px",
                    fontSize: "12px",
                    fontWeight: 600,
                    background: "rgba(124,58,237,0.08)",
                    color: "#7c3aed",
                    width: "fit-content",
                  }}
                >
                  {app.category?.name ?? "General"}
                </span>

                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "4px 10px",
                    borderRadius: "100px",
                    fontSize: "12px",
                    fontWeight: 700,
                    background: app.isActive ? "rgba(5,150,105,0.1)" : "rgba(239,68,68,0.08)",
                    color: app.isActive ? "#059669" : "#dc2626",
                    width: "fit-content",
                  }}
                >
                  {app.isActive ? "● Aktif" : "○ Nonaktif"}
                </span>

                <span
                  style={{
                    fontSize: "12px",
                    color: "#64748b",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {app.url}
                </span>

                <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                  <a
                    href={`/admin/apps/${app.id}/edit`}
                    style={{
                      padding: "6px 14px",
                      borderRadius: "10px",
                      fontSize: "12px",
                      fontWeight: 700,
                      background: "rgba(37,99,235,0.08)",
                      color: "#2563eb",
                      textDecoration: "none",
                      border: "1px solid rgba(37,99,235,0.15)",
                    }}
                  >
                    Edit
                  </a>
                </div>
              </div>
            ))}

            {apps.length === 0 && (
              <div style={{ padding: "40px", textAlign: "center" }}>
                <p style={{ fontSize: "32px", marginBottom: "8px" }}>📭</p>
                <p style={{ fontWeight: 700, color: "#0f172a" }}>Belum ada aplikasi</p>
                <p style={{ fontSize: "13px", color: "#94a3b8", marginTop: "4px" }}>
                  Klik "Tambah Aplikasi" untuk mulai
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
