"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import SmartAlert from "../../components/SmartAlert";
import ToastPopup from "../../components/ToastPopup";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const [toast, setToast] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  function handleCopyEmail() {
    if (!email || typeof navigator === "undefined") return;
    navigator.clipboard?.writeText(email);
    setToast({ message: "Alamat email disalin.", type: "info", id: Date.now() });
  }

  async function handleResend() {
    setErrorInfo(null);

    if (!email) {
      setErrorInfo({
        message: "Alamat email tidak ditemukan.",
        solution: "Kembali ke halaman Buat Akun lalu masukkan email Anda.",
        isSystemError: false,
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorInfo({
        message: "Konfigurasi sistem belum siap.",
        solution: "Hubungi CS untuk bantuan konfigurasi.",
        isSystemError: true,
      });
      return;
    }

    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    setResending(false);

    if (error) {
      setErrorInfo({
        message: "Tautan verifikasi belum dapat dikirim ulang.",
        solution: "Tunggu beberapa saat sebelum mengirim ulang atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }

    setCooldown(30);
    setToast({
      message: "Tautan verifikasi baru telah dikirim ke email Anda.",
      type: "info",
      id: Date.now(),
    });
  }

  return (
    <div className="auth-wrap">
      <ToastPopup toast={toast} onClose={() => setToast(null)} />

      <div className="panel">
        <span className="eyebrow">Aktivasi Akun</span>
        <h1 className="title-lg">Cek kotak masuk email Anda</h1>
        <p className="muted" style={{ marginBottom: "16px" }}>
          Tautan aktivasi telah dikirim ke{" "}
          <strong style={{ color: "var(--ink)" }}>{email || "email Anda"}</strong>.
        </p>

        <div className="alert alert-info" style={{ marginBottom: "18px" }}>
          <div style={{ fontWeight: 600, marginBottom: "4px" }}>Langkah cepat:</div>
          <div>1. Buka email dari Sehat Saku (cek juga folder Spam/Promosi).</div>
          <div>2. Klik tautan konfirmasi akun.</div>
          <div>3. Kembali ke halaman Masuk untuk membuka dashboard.</div>
        </div>

        <SmartAlert error={errorInfo} />

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/login" className="btn btn-primary">
            Lanjut ke Masuk
          </Link>
          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="btn btn-secondary"
          >
            {resending
              ? "Mengirim..."
              : cooldown > 0
              ? `Kirim ulang (${cooldown}d)`
              : "Kirim ulang tautan"}
          </button>
          {email && (
            <button type="button" onClick={handleCopyEmail} className="btn btn-secondary">
              Salin email
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="auth-wrap">
          <div className="panel">
            <p className="muted">Memuat...</p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}