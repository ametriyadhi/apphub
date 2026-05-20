"use client";

import { useState, useTransition } from "react";
import { createUser, updateUser, toggleUserStatus, deleteUser } from "@/lib/actions";

type UserItem = {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string | null;
  isActive: boolean;
};

type RoleItem = {
  id: string;
  name: string;
};

type UserListProps = {
  users: UserItem[];
  roles: RoleItem[];
  currentUserId: string;
};

export function UserList({ users, roles, currentUserId }: UserListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    const key = `toggle-${userId}`;
    setActionLoading(key);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await toggleUserStatus(userId, !currentStatus);
      setSuccessMsg(`Status user berhasil diperbarui!`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal mengubah status keaktifan user.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setActionLoading("create");

    const formData = new FormData(e.currentTarget);
    try {
      await createUser(formData);
      setSuccessMsg("User baru berhasil ditambahkan!");
      setShowAddForm(false);
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal menambahkan user baru.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setActionLoading("update");

    const formData = new FormData(e.currentTarget);
    try {
      await updateUser(formData);
      setSuccessMsg("Profil user berhasil diperbarui!");
      setEditingUser(null);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal memperbarui profil user.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!confirm("Apakah Anda yakin ingin menghapus user ini secara permanen?")) return;

    setErrorMsg("");
    setSuccessMsg("");
    const formData = new FormData(e.currentTarget);
    const userId = formData.get("id") as string;
    
    setActionLoading(`delete-${userId}`);
    try {
      await deleteUser(formData);
      setSuccessMsg("User berhasil dihapus!");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal menghapus user.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-6">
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

      {/* Header controls */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Total: {users.length} User Terdaftar
        </p>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingUser(null);
            setErrorMsg("");
            setSuccessMsg("");
          }}
          className={`flex items-center gap-2 rounded-2xl px-5 py-3 font-bold text-white transition-all shadow-md ${
            showAddForm
              ? "bg-slate-600 hover:bg-slate-700"
              : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 hover:shadow-lg hover:shadow-blue-500/10"
          }`}
        >
          {showAddForm ? "Batal Tambah" : "+ Tambah User Baru"}
        </button>
      </div>

      {/* Add User Form Panel */}
      {showAddForm && (
        <form
          onSubmit={handleCreateUser}
          className="rounded-3xl border border-slate-200 bg-slate-50/50 p-6 space-y-4 animate-scale-in"
        >
          <h3 className="font-extrabold text-slate-800 text-lg">Buat Pengguna Baru</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Nama Lengkap</label>
              <input
                name="name"
                required
                placeholder="cth. John Doe"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Email Perusahaan</label>
              <input
                name="email"
                type="email"
                required
                placeholder="email@perusahaan.com"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Password Akun</label>
              <input
                name="password"
                type="password"
                required
                placeholder="Minimal 6 karakter"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Departemen</label>
              <input
                name="department"
                placeholder="cth. IT, HR, Finance (Opsional)"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Akses Role</label>
              <select
                name="role"
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm font-semibold text-slate-700"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name === "ADMIN"
                      ? "ADMIN (Akses Penuh)"
                      : r.name === "USER"
                      ? "USER (Akses Dashboard)"
                      : `${r.name} (Role Kustom)`}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 pt-6">
              <label className="relative flex cursor-pointer items-center rounded-full">
                <input
                  name="isActive"
                  type="checkbox"
                  defaultChecked
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-slate-300 transition-all checked:border-blue-600 checked:bg-blue-600 focus:outline-none"
                />
                <span className="absolute text-white opacity-0 transition-opacity peer-checked:opacity-100 pointer-events-none left-[3.5px] top-[3.5px]">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
              </label>
              <span className="text-sm font-bold text-slate-700">Aktifkan akun sekarang</span>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              disabled={actionLoading === "create"}
              type="submit"
              className="rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700 transition-colors flex items-center gap-2 shadow"
            >
              {actionLoading === "create" ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Menyimpan...
                </>
              ) : (
                "Simpan User"
              )}
            </button>
          </div>
        </form>
      )}

      {/* Users Grid Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Table Headings (Desktop) */}
        <div className="hidden md:grid grid-cols-5 gap-4 bg-slate-50 p-4 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-400">
          <div>Nama & Email</div>
          <div>Departemen</div>
          <div>Role & Status</div>
          <div className="text-center">Aktifkan Akses</div>
          <div className="text-right">Aksi</div>
        </div>

        {/* Users Rows */}
        <div className="divide-y divide-slate-100">
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const isSavingStatus = actionLoading === `toggle-${user.id}`;
            const isDeleting = actionLoading === `delete-${user.id}`;

            return (
              <div
                key={user.id}
                className="grid grid-cols-1 md:grid-cols-5 gap-3 md:gap-4 p-4 md:items-center hover:bg-slate-50 transition-colors"
              >
                {/* Name & Email */}
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600 text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong className="text-slate-800 font-bold text-sm block leading-tight">
                        {user.name}
                        {isSelf && (
                          <span className="ml-1.5 inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                            Saya
                          </span>
                        )}
                      </strong>
                      <span className="text-slate-400 text-xs">{user.email}</span>
                    </div>
                  </div>
                </div>

                {/* Department */}
                <div>
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    🏢 {user.department ?? "General"}
                  </span>
                </div>

                {/* Role & Status */}
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide uppercase ${
                        user.role === "ADMIN"
                          ? "bg-blue-50 text-blue-600"
                          : "bg-purple-50 text-purple-600"
                      }`}
                    >
                      🛡️ {user.role}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        user.isActive ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      • {user.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>

                {/* Toggle Status Switch */}
                <div className="flex items-center justify-start md:justify-center">
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={user.isActive}
                        disabled={isSelf || isSavingStatus}
                        onChange={() => handleToggleActive(user.id, user.isActive)}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none disabled:opacity-50" />
                    </label>
                    {isSavingStatus && (
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 md:pt-0">
                  <button
                    onClick={() => {
                      setEditingUser(user);
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Edit
                  </button>

                  <form onSubmit={handleDeleteUser}>
                    <input type="hidden" name="id" value={user.id} />
                    <button
                      type="submit"
                      disabled={isSelf || isDeleting}
                      className="rounded-xl border border-red-100 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {isDeleting ? (
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                      ) : (
                        "Hapus"
                      )}
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit User Modal Overlay */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 space-y-4 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-lg">Edit Profil Pengguna</h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              <input type="hidden" name="id" value={editingUser.id} />
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Nama Lengkap</label>
                  <input
                    name="name"
                    required
                    defaultValue={editingUser.name}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Email</label>
                  <input
                    name="email"
                    type="email"
                    required
                    defaultValue={editingUser.email}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                    Ganti Password
                  </label>
                  <input
                    name="password"
                    type="password"
                    placeholder="Kosongkan jika tidak diubah"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Departemen</label>
                  <input
                    name="department"
                    defaultValue={editingUser.department ?? ""}
                    placeholder="cth. IT, HR (Opsional)"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Role Akses</label>
                  <select
                    name="role"
                    defaultValue={editingUser.role}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 transition-colors text-sm font-bold text-slate-700"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <label className="relative flex cursor-pointer items-center rounded-full">
                    <input
                      name="isActive"
                      type="checkbox"
                      disabled={editingUser.id === currentUserId}
                      defaultChecked={editingUser.isActive}
                      className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-slate-300 transition-all checked:border-blue-600 checked:bg-blue-600 focus:outline-none disabled:opacity-50"
                    />
                    <span className="absolute text-white opacity-0 transition-opacity peer-checked:opacity-100 pointer-events-none left-[3.5px] top-[3.5px]">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </label>
                  <span className="text-sm font-bold text-slate-700">Akun Aktif</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  disabled={actionLoading === "update"}
                  type="submit"
                  className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 transition-colors flex items-center gap-2 shadow"
                >
                  {actionLoading === "update" ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Memperbarui...
                    </>
                  ) : (
                    "Simpan Perubahan"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
