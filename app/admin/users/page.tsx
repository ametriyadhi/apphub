import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { UserList } from "./user-list";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.role.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-black text-slate-800">Kelola Pengguna</h1>
          <p className="mt-1 text-sm text-slate-500 mb-6">
            Kelola data karyawan, departemen, role akses admin/user, serta atur aktif/nonaktifnya akun secara terpusat.
          </p>

          <UserList users={users} roles={roles} currentUserId={session.user.id} />
        </div>
      </section>
    </main>
  );
}
