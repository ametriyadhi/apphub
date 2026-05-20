import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/sidebar";
import { createCategory, deleteCategory } from "@/lib/actions";

export default async function CategoriesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-black text-slate-800">Kategori</h1>
          
          <form action={createCategory} className="mt-5 flex gap-3">
            <input
              name="name"
              required
              placeholder="Nama kategori"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 transition-colors"
            />
            <button className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 transition-colors">
              Tambah
            </button>
          </form>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 p-4 font-bold text-slate-700 bg-slate-50/50 hover:bg-slate-50 transition-colors"
              >
                <span>{c.name}</span>
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <button className="text-sm text-red-600 hover:text-red-800 transition-colors font-medium">
                    Hapus
                  </button>
                </form>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
