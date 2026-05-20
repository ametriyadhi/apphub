"use client";

import { useState } from "react";
import { toggleRoleAccess } from "@/lib/actions";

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

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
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
                className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 text-center"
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
  );
}
