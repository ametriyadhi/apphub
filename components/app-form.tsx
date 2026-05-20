import {
  createApplication,
  updateApplication,
  deleteApplication,
} from "@/lib/actions";
import { iconOptions } from "@/components/app-icon";

type CategoryOption = {
  id: string;
  name: string;
};

type RoleOption = {
  id: string;
  name: string;
};

type AppRoleItem = {
  roleId: string;
};

type ApplicationFormData = {
  id: string;
  name: string;
  url: string;
  description: string | null;
  categoryId: string | null;
  iconName: string | null;
  iconUrl: string | null;
  color: string | null;
  isActive: boolean;
  openInNewTab: boolean;
  appRoles?: AppRoleItem[];
};

type AppFormProps = {
  title?: string;
  app?: ApplicationFormData;
  categories: CategoryOption[];
  roles: RoleOption[];
};

const colors = [
  "bg-blue-600",
  "bg-emerald-600",
  "bg-orange-500",
  "bg-violet-600",
  "bg-rose-600",
  "bg-slate-900",
  "bg-yellow-500",
];

export function AppForm({
  title = "Tambah Aplikasi",
  app,
  categories,
  roles,
}: AppFormProps) {
  const selectedRoleIds: string[] = app?.appRoles
    ? app.appRoles.map((item) => item.roleId)
    : [];

  return (
    <form
      action={app ? updateApplication : createApplication}
      className="rounded-3xl bg-white p-6 shadow-sm"
    >
      {app && <input type="hidden" name="id" value={app.id} />}

      <h2 className="mb-6 text-2xl font-black">{title}</h2>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-bold">Nama Aplikasi</label>
          <input
            name="name"
            defaultValue={app?.name ?? ""}
            required
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            placeholder="Contoh: HRIS"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">URL Aplikasi</label>
          <input
            name="url"
            defaultValue={app?.url ?? ""}
            required
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
            placeholder="https://app.company.local"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">Kategori</label>
          <select
            name="categoryId"
            defaultValue={app?.categoryId ?? ""}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
          >
            <option value="">General</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">Icon Lucide</label>
          <select
            name="iconName"
            defaultValue={app?.iconName ?? "AppWindow"}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
          >
            {iconOptions.map((iconName) => (
              <option key={iconName} value={iconName}>
                {iconName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">Warna Card Icon</label>
          <select
            name="color"
            defaultValue={app?.color ?? "bg-blue-600"}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
          >
            {colors.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">Upload Icon Custom</label>
          <input
            name="icon"
            type="file"
            accept="image/*"
            className="w-full rounded-2xl border border-slate-200 px-4 py-3"
          />

          {app?.iconUrl && (
            <p className="mt-2 text-xs text-slate-500">
              Icon saat ini: {app.iconUrl}
            </p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold">Deskripsi</label>
          <textarea
            name="description"
            defaultValue={app?.description ?? ""}
            className="min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3"
            placeholder="Deskripsi singkat aplikasi"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold">Role yang boleh akses</label>
          <select
            name="roleIds"
            multiple
            defaultValue={selectedRoleIds}
            className="h-32 w-full rounded-2xl border border-slate-200 px-4 py-3"
          >
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>

          <p className="mt-2 text-xs text-slate-500">
            Tekan Ctrl/Cmd untuk pilih lebih dari satu role.
          </p>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
            <input
              name="isActive"
              type="checkbox"
              defaultChecked={app?.isActive ?? true}
            />
            Aktif
          </label>

          <label className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
            <input
              name="openInNewTab"
              type="checkbox"
              defaultChecked={app?.openInNewTab ?? true}
            />
            Buka di tab baru
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700"
        >
          Simpan
        </button>

        <a
          href="/admin"
          className="rounded-2xl border border-slate-200 px-5 py-3 font-bold hover:bg-slate-50"
        >
          Batal
        </a>
      </div>
    </form>
  );
}

export function DeleteAppForm({ id }: { id: string }) {
  return (
    <form action={deleteApplication} className="mt-4">
      <input type="hidden" name="id" value={id} />

      <button
        type="submit"
        className="rounded-2xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700"
      >
        Hapus Aplikasi
      </button>
    </form>
  );
}
