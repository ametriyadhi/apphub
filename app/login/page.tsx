import { LoginForm } from "@/components/login-form";
import { getSystemSettings } from "@/lib/settings";

export default async function LoginPage() {
  const settings = await getSystemSettings();

  const features = [
    { icon: "🔐", text: "Akses aplikasi sesuai hak akses & divisi" },
    { icon: "🏢", text: "Portal terpadu satu pintu untuk semua sistem" },
    { icon: "👥", text: "Manajemen pengguna & role dinamis" },
    { icon: "⚡", text: "Cepat, aman, dan mudah digunakan" },
  ];

  return (
    <main
      className="login-bg relative overflow-hidden"
      style={{ minHeight: "100vh" }}
    >
      {/* Decorative blobs — visible on all sizes */}
      <div
        style={{
          position: "absolute",
          top: "-10%",
          left: "-10%",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          right: "30%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(14,165,233,0.2) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />

      <div className="login-panels">
        {/* ===== LEFT PANEL — Branding (tablet+ only) ===== */}
        <div className="login-left-panel">
          {/* Logo */}
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 22,
              background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
              boxShadow: "0 16px 48px rgba(37, 99, 235, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 24,
              overflow: "hidden",
            }}
          >
            {settings.appLogo ? (
              <img
                src={settings.appLogo}
                alt="Logo"
                style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8 }}
              />
            ) : (
              <span style={{ fontSize: 32 }}>⚡</span>
            )}
          </div>

          {/* App Name */}
          <h1
            style={{
              color: "white",
              fontSize: "40px",
              fontWeight: 900,
              letterSpacing: "-1px",
              lineHeight: 1.1,
              marginBottom: 12,
            }}
          >
            {settings.appName}
          </h1>

          {/* Tagline */}
          <p
            style={{
              color: "rgba(255,255,255,0.7)",
              fontSize: "16px",
              fontWeight: 500,
              lineHeight: 1.6,
              marginBottom: 40,
              maxWidth: 380,
            }}
          >
            {settings.appDescription}
          </p>

          {/* Feature list */}
          <ul className="login-feature-list">
            {features.map((f) => (
              <li key={f.text} className="login-feature-item">
                <span className="login-feature-icon">{f.icon}</span>
                {f.text}
              </li>
            ))}
          </ul>

          {/* Bottom copyright */}
          <p
            style={{
              color: "rgba(255,255,255,0.35)",
              fontSize: "12px",
              marginTop: "auto",
              paddingTop: 48,
            }}
          >
            {settings.copyrightText}
          </p>
        </div>

        {/* ===== RIGHT PANEL — Login Form ===== */}
        <div className="login-right-panel">
          <div className="login-form-box animate-scale-in">
            {/* Brand — mobile only */}
            <div className="text-center mb-8 md:hidden">
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
                  boxShadow: "0 12px 40px rgba(37, 99, 235, 0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  overflow: "hidden",
                }}
              >
                {settings.appLogo ? (
                  <img
                    src={settings.appLogo}
                    alt="Logo"
                    style={{ width: "100%", height: "100%", objectFit: "contain", padding: 6 }}
                  />
                ) : (
                  <span style={{ fontSize: 28 }}>⚡</span>
                )}
              </div>
              <h1 style={{ color: "white", fontSize: 28, fontWeight: 900, letterSpacing: "-0.5px" }}>
                {settings.appName}
              </h1>
              <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, fontWeight: 500, marginTop: 4 }}>
                {settings.appDescription}
              </p>
            </div>

            {/* Login Card */}
            <div className="login-card">
              {/* Desktop only header */}
              <div className="hidden md:block mb-6">
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 16,
                    overflow: "hidden",
                  }}
                >
                  {settings.appLogo ? (
                    <img
                      src={settings.appLogo}
                      alt="Logo"
                      style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4 }}
                    />
                  ) : (
                    <span style={{ fontSize: 20 }}>⚡</span>
                  )}
                </div>
                <h2 style={{ fontSize: 22, fontWeight: 900, color: "#0f172a", marginBottom: 4, letterSpacing: "-0.3px" }}>
                  Selamat Datang
                </h2>
                <p style={{ fontSize: 13, color: "#64748b" }}>
                  Masuk ke <strong style={{ color: "#0f172a" }}>{settings.appName}</strong>
                </p>
              </div>

              {/* Mobile card title */}
              <div className="md:hidden mb-6">
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
                  Masuk ke Akun
                </h2>
                <p style={{ fontSize: 13, color: "#64748b" }}>
                  Gunakan email dan password yang diberikan oleh admin
                </p>
              </div>

              <LoginForm />
            </div>

            {/* Copyright — mobile only (desktop shows in left panel) */}
            <p
              className="md:hidden"
              style={{
                color: "rgba(255,255,255,0.4)",
                fontSize: 12,
                textAlign: "center",
                marginTop: 20,
              }}
            >
              {settings.copyrightText}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
