import { LoginForm } from "@/components/login-form";
import { getSystemSettings } from "@/lib/settings";

export default async function LoginPage() {
  const settings = await getSystemSettings();

  return (
    <main className="login-bg flex min-h-screen items-center justify-center p-5" style={{ position: "relative", overflow: "hidden" }}>
      {/* Decorative blobs */}
      <div
        style={{
          position: "absolute",
          top: "-10%",
          left: "-10%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(37,99,235,0.3) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          right: "-10%",
          width: "350px",
          height: "350px",
          background: "radial-gradient(circle, rgba(14,165,233,0.25) 0%, transparent 70%)",
          borderRadius: "50%",
          pointerEvents: "none",
        }}
      />

      <div className="w-full max-w-sm animate-scale-in" style={{ zIndex: 1 }}>
        {/* Brand */}
        <div className="text-center mb-8">
          <div
            className="mx-auto mb-4 flex items-center justify-center"
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "20px",
              background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
              boxShadow: "0 12px 40px rgba(37, 99, 235, 0.5)",
              overflow: "hidden",
            }}
          >
            {settings.appLogo ? (
              <img src={settings.appLogo} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "contain", padding: "6px" }} />
            ) : (
              <span style={{ fontSize: "28px" }}>⚡</span>
            )}
          </div>
          <h1
            style={{
              color: "white",
              fontSize: "28px",
              fontWeight: 900,
              letterSpacing: "-0.5px",
            }}
          >
            {settings.appName}
          </h1>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "14px", fontWeight: 500, marginTop: "4px" }}>
            {settings.appDescription}
          </p>
        </div>

        {/* Login Card */}
        <div className="login-card">
          <h2
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "#0f172a",
              marginBottom: "6px",
            }}
          >
            Masuk ke Akun
          </h2>
          <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "24px" }}>
            Gunakan email dan password yang diberikan oleh admin
          </p>

          <LoginForm />


        </div>

        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textAlign: "center", marginTop: "20px" }}>
          {settings.copyrightText}
        </p>
      </div>
    </main>
  );
}

