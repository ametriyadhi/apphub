"use client";

import { useRouter, useSearchParams } from "next/navigation";

type UserItem = {
  id: string;
  name: string;
  role: string;
  email: string;
};

export function ImpersonateSelector({ users }: { users: UserItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentImpersonate = searchParams.get("impersonate") || "";

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set("impersonate", val);
    } else {
      params.delete("impersonate");
    }
    router.push(`/dashboard?${params.toString()}`);
  };

  return (
    <div
      className="animate-slide-down"
      style={{
        background: "white",
        border: "1px solid #e2e8f0",
        borderRadius: "20px",
        padding: "14px 16px",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <p style={{ fontSize: "11px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "#2563eb", marginBottom: "6px" }}>
        👥 Simulasi Hak Akses User
      </p>
      <select
        value={currentImpersonate}
        onChange={handleChange}
        style={{
          width: "100%",
          background: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "8px 12px",
          fontSize: "13px",
          fontWeight: 700,
          color: "#0f172a",
          outline: "none",
          cursor: "pointer",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='2 4 6 8 10 4'/></svg>")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
          paddingRight: "36px",
        }}
      >
        <option value="">[Mode Admin] Tampilkan Semua Aplikasi</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name} — {u.role}
          </option>
        ))}
      </select>
    </div>
  );
}
