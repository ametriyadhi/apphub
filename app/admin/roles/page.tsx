import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { RoleMatrix } from "./role-matrix";

export default async function RoleAccessPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [apps, roles] = await Promise.all([
    prisma.application.findMany({
      include: { category: true },
      orderBy: { name: "asc" },
    }),
    prisma.role.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  const appRoles = await prisma.applicationRole.findMany();
  const initialAccess: Record<string, string[]> = {};

  apps.forEach((app) => {
    initialAccess[app.id] = appRoles
      .filter((ar) => ar.applicationId === app.id)
      .map((ar) => ar.roleId);
  });

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-black text-slate-800">Role Access Management</h1>
          <p className="mt-1 text-sm text-slate-500 mb-6">
            Kelola hak akses masing-masing aplikasi untuk setiap role secara real-time. Beri centang untuk mengizinkan akses.
          </p>

          <RoleMatrix apps={apps} roles={roles} initialAccess={initialAccess} />
        </div>
      </section>
    </main>
  );
}
