import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { AppForm } from "@/components/app-form";

export default async function CreateAppPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [categories, roles] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <AppForm categories={categories} roles={roles} />
      </section>
    </main>
  );
}
