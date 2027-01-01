"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PasswordInput from "../../components/PasswordInput";
import { supabase } from "../../lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasRecoverySession, setHasRecoverySession] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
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
    return () => window.removeEventListener("ss-lang-change", onLang);
  }, []);

  const isEn = lang === "en";

  useEffect(() => {
    let active = true;

    async function initRecoverySession() {
      try {
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          const code = url.searchParams.get("code");

          if (code) {
            const { error: exchangeError } =
              await supabase.auth.exchangeCodeForSession(code);
            if (exchangeError && active) {
              setError(
                exchangeError.message ||
                  (isEn
                    ? "Reset link is invalid or has expired."
                    : "Tautan reset tidak valid atau sudah kedaluwarsa.")
              );
            }
          }
        }

        const { data, error: sessionError } =
          await supabase.auth.getSession();

        if (!active) return;

        if (sessionError || !data?.session) {
          setHasRecoverySession(false);
        } else {
          setHasRecoverySession(true);
        }
      } catch (err) {
        if (active) {
          setHasRecoverySession(false);
          setError(
            err?.message ||
              (isEn
                ? "Failed to verify the password recovery session."
                : "Gagal memverifikasi sesi pemulihan kata sandi.")
          );
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    initRecoverySession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;
        if (event === "PASSWORD_RECOVERY" || Boolean(session)) {
          setHasRecoverySession(true);
          setCheckingSession(false);
        }
      }
    );

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [isEn]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError(
        isEn
          ? "New password must be at least 8 characters."
          : "Kata sandi baru minimal 8 karakter."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        isEn
          ? "New password confirmation does not match."
          : "Konfirmasi kata sandi baru tidak sama."
      );
      return;
    }

    setLoading(true);
    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        setError(
          isEn
            ? "Reset session was not found or has expired. Please request a new link."
            : "Sesi reset tidak ditemukan atau sudah kedaluwarsa. Silakan minta tautan baru."
        );
        setHasRecoverySession(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(
          updateError.message ||
            (isEn ? "Failed to update password." : "Gagal memperbarui kata sandi.")
        );
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setMessage(
        isEn
          ? "Password updated successfully. Redirecting to sign in..."
          : "Kata sandi berhasil diperbarui. Mengalihkan ke halaman masuk..."
      );

      await supabase.auth.signOut({ scope: "local" }).catch(() => {});

      setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(
        err?.message ||
          (isEn ? "Failed to update password." : "Gagal memperbarui kata sandi.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel auth-card">
      <div className="auth-head-row">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          {isEn ? "Account Security" : "Keamanan Akun"}
        </span>
        <span className="badge">Sehat Saku</span>
      </div>

      <h1 className="title-lg" style={{ marginTop: 12, marginBottom: 6 }}>
        {isEn ? "Reset Password" : "Atur Ulang Kata Sandi"}
      </h1>
      <p className="muted" style={{ marginBottom: 20 }}>
        {isEn
          ? "Enter a new password for your Sehat Saku account."
          : "Masukkan kata sandi baru untuk akun Sehat Saku Anda."}
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-info">{message}</div>}

      {checkingSession ? (
        <p className="muted">
          {isEn ? "Verifying reset link..." : "Memverifikasi tautan reset..."}
        </p>
      ) : !hasRecoverySession && !message ? (
        <div>
          <p className="muted" style={{ marginBottom: 14 }}>
            {isEn
              ? "Reset link is invalid or has expired. Please request a new recovery link."
              : "Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta tautan pemulihan yang baru."}
          </p>
          <Link href="/forgot-password" className="btn btn-primary">
            {isEn ? "Request New Reset Link" : "Minta Tautan Reset Baru"}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="resetPassword">
              {isEn ? "New password" : "Kata sandi baru"}
            </label>
            <PasswordInput
              id="resetPassword"
              name="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEn ? "At least 8 characters" : "Minimal 8 karakter"}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label htmlFor="resetConfirmPassword">
              {isEn ? "Confirm new password" : "Konfirmasi kata sandi baru"}
            </label>
            <PasswordInput
              id="resetConfirmPassword"
              name="confirmPassword"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={isEn ? "Repeat new password" : "Ulangi kata sandi baru"}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading}
          >
            {loading
              ? isEn
                ? "Saving..."
                : "Menyimpan..."
              : isEn
              ? "Save New Password"
              : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      )}
    </div>
  );
}