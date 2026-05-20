import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getSystemSettings } from "@/lib/settings";
import { AdminSidebar } from "@/components/sidebar";
import { BrandingForm } from "./branding-form";

export default async function BrandingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const settings = await getSystemSettings();

  return (
    <main className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <section className="flex-1 p-6 lg:p-8">
        <div className="rounded-3xl bg-white p-6 lg:p-8 shadow-sm max-w-5xl">
          <div className="mb-8 border-b border-slate-100 pb-5">
            <h1 className="text-2xl font-black text-slate-800">Pengaturan Branding</h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Ubah identitas visual portal AppHub Anda. Konfigurasi kustom logo, nama aplikasi, slogan depan, dan hak cipta footer secara universal.
            </p>
          </div>

          <BrandingForm initialSettings={settings} />
        </div>
      </section>
    </main>
  );
}
