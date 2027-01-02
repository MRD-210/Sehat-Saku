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
  const [lang, setLang] = useState("id");

  useEffect(() => {
    const saved = localStorage.getItem("ss-lang") || "id";
    setLang(saved);
    document.documentElement.lang = saved;
    const onLang = (e) => {
      const next = e?.detail || localStorage.getItem("ss-lang") || "id";
      setLang(next);
      document.documentElement.lang = next;
    };
    window.addEventListener("ss-lang-change", onLang);
    window.addEventListener("storage", onLang);
    return () => {
      window.removeEventListener("ss-lang-change", onLang);
      window.removeEventListener("storage", onLang);
    };
  }, []);

  const isEn = lang === "en";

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
    setToast({
      message: isEn ? "Email address copied." : "Alamat email disalin.",
      type: "info",
      id: Date.now(),
    });
  }

  async function handleResend() {
    setErrorInfo(null);

    if (!email) {
      setErrorInfo({
        message: isEn ? "Email address was not found." : "Alamat email tidak ditemukan.",
        solution: isEn
          ? "Go back to Create Account and enter your email."
          : "Kembali ke halaman Buat Akun lalu masukkan email Anda.",
        isSystemError: false,
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrorInfo({
        message: isEn ? "System configuration is not ready." : "Konfigurasi sistem belum siap.",
        solution: isEn
          ? "Contact support for configuration assistance."
          : "Hubungi CS untuk bantuan konfigurasi.",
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
        message: isEn
          ? "Verification link could not be resent."
          : "Tautan verifikasi belum dapat dikirim ulang.",
        solution: isEn
          ? "Wait a moment before trying again or contact support."
          : "Tunggu beberapa saat sebelum mengirim ulang atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }

    setCooldown(30);
    setToast({
      message: isEn
        ? "A new verification link has been sent to your email (check spam)."
        : "Tautan verifikasi baru telah dikirim ke email Anda (cek di spam).",
      type: "info",
      id: Date.now(),
    });
  }

  return (
    <div className="auth-wrap">
      <ToastPopup toast={toast} onClose={() => setToast(null)} />

      <div className="panel">
        <span className="eyebrow">
          {isEn ? "Account Activation" : "Aktivasi Akun"}
        </span>
        <h1 className="title-lg">
          {isEn ? "Check your email inbox" : "Cek kotak masuk email Anda"}
        </h1>
        <p className="muted" style={{ marginBottom: "16px" }}>
          {isEn ? (
            <>
              An activation link has been sent to{" "}
              <strong style={{ color: "var(--ink)" }}>{email || "your email"}</strong>{" "}
              (check spam).
            </>
          ) : (
            <>
              Tautan aktivasi telah dikirim ke{" "}
              <strong style={{ color: "var(--ink)" }}>{email || "email Anda"}</strong>{" "}
              (cek di spam).
            </>
          )}
        </p>

        <div className="alert alert-info" style={{ marginBottom: "18px" }}>
          <div style={{ fontWeight: 600, marginBottom: "4px" }}>
            {isEn ? "Quick steps:" : "Langkah cepat:"}
          </div>
          <div>
            {isEn
              ? "1. Open the email from Sehat Saku (check spam/promotions too)."
              : "1. Buka email dari Sehat Saku (cek juga folder Spam/Promosi)."}
          </div>
          <div>
            {isEn
              ? "2. Click the account confirmation link."
              : "2. Klik tautan konfirmasi akun."}
          </div>
          <div>
            {isEn
              ? "3. Return to Sign In to open your dashboard."
              : "3. Kembali ke halaman Masuk untuk membuka dashboard."}
          </div>
        </div>

        <SmartAlert error={errorInfo} isEn={isEn} />

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/login" className="btn btn-primary">
            {isEn ? "Continue to Sign In" : "Lanjut ke Masuk"}
          </Link>
          <button
            type="button"
            disabled={resending || cooldown > 0}
            onClick={handleResend}
            className="btn btn-secondary"
          >
            {resending
              ? isEn
                ? "Sending..."
                : "Mengirim..."
              : cooldown > 0
              ? isEn
                ? `Resend (${cooldown}s)`
                : `Kirim ulang (${cooldown}d)`
              : isEn
              ? "Resend link"
              : "Kirim ulang tautan"}
          </button>
          {email && (
            <button type="button" onClick={handleCopyEmail} className="btn btn-secondary">
              {isEn ? "Copy email" : "Salin email"}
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
            <p className="muted">
              {typeof window !== "undefined" && localStorage.getItem("ss-lang") === "en"
                ? "Loading..."
                : "Memuat..."}
            </p>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}