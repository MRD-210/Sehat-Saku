"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [successText, setSuccessText] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyRecoverySession() {
      if (!isSupabaseConfigured || !supabase) {
        if (active) setErrorText("Konfigurasi Supabase belum siap.");
        return;
      }

      const { data, error } = await supabase.auth.getSession();
      if (!active) return;

      if (error || !data?.session) {
        setErrorText("Tautan pemulihan tidak valid atau sudah kedaluwarsa. Minta tautan baru dari halaman Lupa Kata Sandi.");
        return;
      }

      setSessionReady(true);
    }

    verifyRecoverySession();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorText("");
    setSuccessText("");

    if (password.length < 8) {
      setErrorText("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorText("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      setErrorText(error.message || "Kata sandi belum berhasil diperbarui.");
      return;
    }

    setSuccessText("Kata sandi berhasil diperbarui. Silakan masuk kembali.");
    await supabase.auth.signOut();
    setTimeout(() => router.replace("/login"), 1200);
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Buat kata sandi baru</h1>
        <p className="muted" style={{ marginBottom: "18px" }}>
          Gunakan kata sandi baru untuk akun Sehat Saku Anda.
        </p>

        {errorText && <div className="alert alert-error" role="alert">{errorText}</div>}
        {successText && <div className="alert alert-info" role="status">{successText}</div>}

        {sessionReady ? (
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="newPassword">Kata sandi baru</label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="control"
              />
            </div>
            <div className="field">
              <label htmlFor="confirmNewPassword">Ulangi kata sandi baru</label>
              <input
                id="confirmNewPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="control"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: "100%" }}>
              {submitting ? "Menyimpan..." : "Simpan kata sandi"}
            </button>
          </form>
        ) : (
          <p className="muted">Periksa tautan pemulihan dari email atau minta tautan baru.</p>
        )}

        <p className="muted" style={{ marginTop: "16px", textAlign: "center" }}>
          <Link href="/forgot-password" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Minta tautan baru
          </Link>
        </p>
      </div>
    </div>
  );
}
