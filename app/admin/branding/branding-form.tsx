"use client";


import React, { useState, useRef } from "react";
import { 
  AppWindow, 
  FileText, 
  Copyright, 
  Upload, 
  Trash2, 
  RefreshCcw, 
  CheckCircle, 
  AlertCircle, 
  Image as ImageIcon 
} from "lucide-react";
import { updateSystemSettings } from "@/lib/actions";

type SystemSettings = {
  appName: string;
  appDescription: string;
  appLogo: string;
  copyrightText: string;
};

interface BrandingFormProps {
  initialSettings: SystemSettings;
}

export function BrandingForm({ initialSettings }: BrandingFormProps) {
  const [appName, setAppName] = useState(initialSettings.appName);
  const [appDescription, setAppDescription] = useState(initialSettings.appDescription);
  const [copyrightText, setCopyrightText] = useState(initialSettings.copyrightText);
  
  const [logoPreview, setLogoPreview] = useState<string | null>(initialSettings.appLogo || null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    setStatus(null);

    if (!file) return;

    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setFileError("Ukuran logo maksimal adalah 2MB");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate type
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFileError("Format file harus berupa PNG, JPG, SVG, atau WEBP");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);
    setRemoveLogo(false);
  };

  const handleRemoveLogo = (e: React.MouseEvent) => {
    e.preventDefault();
    setLogoPreview(null);
    setRemoveLogo(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleResetForm = (e: React.MouseEvent) => {
    e.preventDefault();
    setAppName(initialSettings.appName);
    setAppDescription(initialSettings.appDescription);
    setCopyrightText(initialSettings.copyrightText);
    setLogoPreview(initialSettings.appLogo || null);
    setRemoveLogo(false);
    setFileError(null);
    setStatus(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      const formData = new FormData();
      formData.append("appName", appName);
      formData.append("appDescription", appDescription);
      formData.append("copyrightText", copyrightText);
      formData.append("removeLogo", String(removeLogo));
      
      const file = fileInputRef.current?.files?.[0];
      if (file) {
        formData.append("appLogo", file);
      }

      const res = await updateSystemSettings(formData);
      if (res.success) {
        setStatus({ type: "success", text: res.message });
        
        // If image uploaded successfully, update the state path from the response if it returns one
        // Note: setting revalidates server-side so standard reload / router pushes get new images.
        // Let's scroll to top to see success message.
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setStatus({ type: "error", text: "Terjadi kesalahan saat menyimpan pengaturan." });
      }
    } catch (err: any) {
      console.error(err);
      setStatus({ type: "error", text: err.message || "Gagal memperbarui pengaturan." });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {status && (
        <div 
          className={`flex items-start gap-3 rounded-2xl p-4 animate-fade-in ${
            status.type === "success" 
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold text-sm">
              {status.type === "success" ? "Berhasil!" : "Gagal!"}
            </p>
            <p className="text-xs mt-0.5 opacity-90">{status.text}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Logo configuration */}
        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700">Logo Aplikasi (White Label)</label>
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 transition-all hover:bg-slate-100/50">
            
            {/* Logo Preview Container */}
            <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden mb-4 select-none">
              {logoPreview ? (
                <img 
                  src={logoPreview} 
                  alt="App Logo Preview" 
                  className="w-full h-full object-contain p-2"
                  onError={() => {
                    // Fallback to text default if error
                    setLogoPreview(null);
                  }}
                />
              ) : (
                <span className="text-4xl filter drop-shadow-sm font-black text-indigo-600 select-none">⚡</span>
              )}
            </div>

            <p className="text-xs font-semibold text-slate-500 mb-1">Pratinjau Logo Aktif</p>
            <p className="text-[10px] text-slate-400 text-center mb-4 max-w-[180px]">
              Tampil di Sidebar, Halaman Login, dan Dashboard utama.
            </p>

            <div className="flex flex-col gap-2 w-full">
              {/* File picker custom trigger */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-2xl shadow-sm transition hover:bg-slate-50"
              >
                <Upload className="h-4 w-4 text-slate-500" />
                Pilih File Logo
              </button>

              {logoPreview && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="flex items-center justify-center gap-2 w-full py-2.5 px-4 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-2xl transition hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus & Reset Logo
                </button>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".png,.jpg,.jpeg,.svg,.webp"
              className="hidden"
            />
          </div>
          
          {fileError && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{fileError}</span>
            </div>
          )}
          <p className="text-[11px] text-slate-400 leading-normal">
            * Rekomendasi format logo: <strong>PNG berkas transparan</strong> atau <strong>SVG</strong> dengan aspek rasio mendekati persegi (1:1) berukuran minimal 128x128 piksel.
          </p>
        </div>

        {/* Right column: Form texts settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* App Name */}
          <div className="space-y-2">
            <label htmlFor="appName" className="block text-sm font-bold text-slate-700">
              Nama Aplikasi / Portal <span className="text-rose-500">*</span>
            </label>
            <div className="relative rounded-2xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <AppWindow className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                id="appName"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Contoh: AppHub, Portal Karyawan, dsb."
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Nama utama portal Anda yang digunakan pada judul halaman browser, banner login, dan header navigasi.
            </p>
          </div>

          {/* App Description */}
          <div className="space-y-2">
            <label htmlFor="appDescription" className="block text-sm font-bold text-slate-700">
              Deskripsi Portal / Slogan
            </label>
            <div className="relative rounded-2xl shadow-sm">
              <div className="absolute top-3 left-0 pl-4 flex items-start pointer-events-none">
                <FileText className="h-5 w-5 text-slate-400" />
              </div>
              <textarea
                id="appDescription"
                rows={3}
                value={appDescription}
                onChange={(e) => setAppDescription(e.target.value)}
                placeholder="Contoh: Portal Layanan Terintegrasi Internal Perusahaan"
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Kalimat slogan/keterangan singkat yang muncul di halaman depan masuk/login untuk memandu pengguna.
            </p>
          </div>

          {/* Copyright Text */}
          <div className="space-y-2">
            <label htmlFor="copyrightText" className="block text-sm font-bold text-slate-700">
              Teks Copyright Footer
            </label>
            <div className="relative rounded-2xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Copyright className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                id="copyrightText"
                value={copyrightText}
                onChange={(e) => setCopyrightText(e.target.value)}
                placeholder="Contoh: © 2026 PT Maju Mundur Sentosa — Seluruh Hak Cipta Dilindungi."
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
              />
            </div>
            <p className="text-[11px] text-slate-400">
              Teks hak cipta hukum/footer yang dimuat pada pojok bawah halaman login dan dashboard utama karyawan.
            </p>
          </div>
        </div>
      </div>

      <hr className="border-slate-100 my-6" />

      {/* Form Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleResetForm}
          disabled={isSubmitting}
          className="flex items-center gap-2 px-5 py-3 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl transition hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset Isian
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center gap-2 px-6 py-3 min-w-[140px] text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-2xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Menyimpan...
            </>
          ) : (
            "Simpan Perubahan"
          )}
        </button>
      </div>
    </form>
  );
}
