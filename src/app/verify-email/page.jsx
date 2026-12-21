"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import SmartAlert from "../../components/SmartAlert";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [resending, setResending] = useState(false);
  const [resentMsg, setResentMsg] = useState("");
  const [errorInfo, setErrorInfo] = useState(null);

  async function handleResend() {
    setErrorInfo(null);
    setResentMsg("");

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

    setResentMsg("Tautan verifikasi telah dikirim ulang. Periksa kotak masuk atau folder spam.");
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Cek email Anda</h1>
        <p className="muted" style={{ marginBottom: "16px" }}>
          Kami telah mengirimkan tautan verifikasi ke{" "}
          <strong>{email || "alamat email Anda"}</strong>. Buka tautan tersebut untuk mengaktifkan
          akun Anda.
        </p>

        <SmartAlert error={errorInfo} />
        {resentMsg && <div className="alert alert-info">{resentMsg}</div>}

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/login" className="btn btn-primary">
            Masuk
          </Link>
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="btn btn-secondary"
          >
            {resending ? "Mengirim..." : "Kirim ulang tautan"}
          </button>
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