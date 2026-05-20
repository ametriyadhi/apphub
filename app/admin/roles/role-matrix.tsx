"use client";

import { useState, useEffect, useTransition } from "react";
import { toggleRoleAccess, createRole, deleteRole } from "@/lib/actions";
import { Trash2 } from "lucide-react";

type RoleOption = {
  id: string;
  name: string;
  description: string | null;
};

type AppOption = {
  id: string;
  name: string;
  category: { name: string } | null;
};

type RoleMatrixProps = {
  apps: AppOption[];
  roles: RoleOption[];
  initialAccess: Record<string, string[]>;
};

export function RoleMatrix({ apps, roles, initialAccess }: RoleMatrixProps) {
  const [access, setAccess] = useState<Record<string, string[]>>(initialAccess);
  const [loading, setLoading] = useState<string | null>(null);
  
  // Role creation states
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sync state with parent server data
  useEffect(() => {
    setAccess(initialAccess);
  }, [initialAccess]);

  const handleToggle = async (appId: string, roleId: string, allowed: boolean) => {
    const key = `${appId}-${roleId}`;
    setLoading(key);
    try {
      await toggleRoleAccess(appId, roleId, allowed);
      setAccess((prev) => {
        const prevRoles = prev[appId] ?? [];
        const nextRoles = allowed
          ? [...prevRoles, roleId]
          : prevRoles.filter((id) => id !== roleId);
        return { ...prev, [appId]: nextRoles };
      });
    } catch (err) {
      console.error("Gagal mengubah hak akses:", err);
      alert("Gagal memperbarui hak akses. Silakan coba lagi.");
    } finally {
      setLoading(null);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    setErrorMsg("");
    setSuccessMsg("");

    startTransition(async () => {
      try {
        await createRole(roleName, roleDesc);
        setSuccessMsg(`Role "${roleName.toUpperCase()}" berhasil ditambahkan!`);
        setRoleName("");
        setRoleDesc("");
      } catch (err: any) {
        setErrorMsg(err.message || "Gagal membuat role baru.");
      }
    });
  };

  const handleDeleteRole = async (roleId: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus role "${name}"?\nSemua pemetaan akses aplikasi untuk role ini akan dihapus secara permanen!`)) return;
    setErrorMsg("");
    setSuccessMsg("");
    setDeletingId(roleId);

    try {
      await deleteRole(roleId);
      setSuccessMsg(`Role "${name}" berhasil dihapus!`);
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menghapus role.");
    } finally {
      setDeletingId(null);
    }
  };

  const customRoles = roles.filter((r) => r.name !== "ADMIN" && r.name !== "USER");

  return (
    <div className="space-y-8">
      {/* Notifications */}
      {errorMsg && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-600 animate-slide-down">
          <span className="text-lg">⚠️</span>
          <p className="text-sm font-semibold">{errorMsg}</p>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-600 animate-slide-down">
          <span className="text-lg">✅</span>
          <p className="text-sm font-semibold">{successMsg}</p>
        </div>
      )}

      {/* Grid: Role Management Panel */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Form Tambah Role */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50/50 p-6 space-y-4 md:col-span-1">
          <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
            <span>➕</span> Tambah Role Baru
          </h3>
          <form onSubmit={handleCreateRole} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Nama Role</label>
              <input
                type="text"
                required
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                placeholder="cth. MARKETING, FINANCE"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm font-semibold uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Deskripsi</label>
              <input
                type="text"
                value={roleDesc}
                onChange={(e) => setRoleDesc(e.target.value)}
                placeholder="Deskripsi singkat peran"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 py-3 font-bold text-white transition-all shadow flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              {isPending ? "Memproses..." : "+ Tambah Role"}
            </button>
          </form>
        </div>

        {/* List Role Custom */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 md:col-span-2">
          <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
            <span>🛡️</span> Daftar Role Kustom
          </h3>
          <p className="text-xs text-slate-400">
            Role berikut adalah role kustom yang dapat Anda hapus. Role sistem bawaan (ADMIN & USER) dilindungi.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {customRoles.length === 0 ? (
              <div className="col-span-2 text-center py-6 text-sm text-slate-400 font-semibold bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                Belum ada role kustom yang dibuat.
              </div>
            ) : (
              customRoles.map((role) => (
                <div
                  key={role.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <strong className="block text-slate-800 font-extrabold text-sm tracking-wide">
                      {role.name}
                    </strong>
                    <span className="block text-xs text-slate-400 truncate mt-0.5">
                      {role.description || "Tidak ada deskripsi"}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteRole(role.id, role.name)}
                    disabled={deletingId === role.id}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50 shrink-0"
                    title="Hapus Role"
                  >
                    {deletingId === role.id ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Matrix Pembagi */}
      <div className="border-t border-slate-100 my-6" />

      {/* Matrix Table Hak Akses */}
      <div>
        <h3 className="font-extrabold text-slate-800 text-base mb-4 flex items-center gap-2">
          <span>📋</span> Matriks Hak Akses Aplikasi
        </h3>
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Nama Aplikasi
                </th>
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Kategori
                </th>
                {roles.map((role) => (
                  <th
                    key={role.id}
                    className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-center min-w-[100px]"
                  >
                    {role.name}
                    {role.description && (
                      <span className="block text-[10px] font-normal text-slate-400 capitalize mt-0.5">
                        {role.description}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apps.map((app) => {
                const allowedRoles = access[app.id] ?? [];
                return (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 font-bold text-sm">
                          🖥️
                        </div>
                        <span className="font-bold text-slate-800 text-sm">
                          {app.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        {app.category?.name ?? "General"}
                      </span>
                    </td>
                    {roles.map((role) => {
                      const isAllowed = allowedRoles.includes(role.id);
                      const isSaving = loading === `${app.id}-${role.id}`;
                      return (
                        <td key={role.id} className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <label className="relative flex cursor-pointer items-center rounded-full p-2">
                              <input
                                type="checkbox"
                                checked={isAllowed}
                                disabled={isSaving}
                                onChange={(e) =>
                                  handleToggle(app.id, role.id, e.target.checked)
                                }
                                className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-slate-300 transition-all checked:border-blue-600 checked:bg-blue-600 focus:outline-none disabled:opacity-50"
                              />
                              <span className="absolute text-white opacity-0 transition-opacity peer-checked:opacity-100 pointer-events-none left-[12px] top-[12px]">
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-3.5 w-3.5"
                                  viewBox="0 0 20 20"
                                  fill="currentColor"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </span>
                            </label>
                            {isSaving && (
                              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent inline-block" />
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {apps.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              Belum ada aplikasi yang terdaftar.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
