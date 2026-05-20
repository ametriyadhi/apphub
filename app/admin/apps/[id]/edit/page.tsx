import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { AppForm, DeleteAppForm } from "@/components/app-form";

export default async function EditAppPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const [app, categories, roles] = await Promise.all([
    prisma.application.findUnique({
      where: { id: params.id },
      include: { appRoles: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!app) notFound();

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <AppForm title="Edit Aplikasi" app={app} categories={categories} roles={roles} />
        <DeleteAppForm id={app.id} />
      </section>
    </main>
  );
}
