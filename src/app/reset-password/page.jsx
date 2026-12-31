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
                  "Tautan reset tidak valid atau sudah kedaluwarsa."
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
            err?.message || "Gagal memverifikasi sesi pemulihan kata sandi."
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
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak sama.");
      return;
    }

    setLoading(true);
    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        setError(
          "Sesi reset tidak ditemukan atau sudah kedaluwarsa. Silakan minta tautan baru."
        );
        setHasRecoverySession(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message || "Gagal memperbarui kata sandi.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setMessage(
        "Kata sandi berhasil diperbarui. Mengalihkan ke halaman masuk..."
      );

      await supabase.auth.signOut({ scope: "local" }).catch(() => {});

      setTimeout(() => {
        router.replace("/login");
        router.refresh();
      }, 1200);
    } catch (err) {
      setError(err?.message || "Gagal memperbarui kata sandi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel auth-card">
      <div className="auth-head-row">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          Keamanan Akun
        </span>
        <span className="badge">Sehat Saku</span>
      </div>

      <h1 className="title-lg" style={{ marginTop: 12, marginBottom: 6 }}>
        Atur Ulang Kata Sandi
      </h1>
      <p className="muted" style={{ marginBottom: 20 }}>
        Masukkan kata sandi baru untuk akun Sehat Saku Anda.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-info">{message}</div>}

      {checkingSession ? (
        <p className="muted">Memverifikasi tautan reset...</p>
      ) : !hasRecoverySession && !message ? (
        <div>
          <p className="muted" style={{ marginBottom: 14 }}>
            Tautan reset tidak valid atau sudah kedaluwarsa. Silakan minta
            tautan pemulihan yang baru.
          </p>
          <Link href="/forgot-password" className="btn btn-primary">
            Minta Tautan Reset Baru
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="resetPassword">Kata sandi baru</label>
            <PasswordInput
              id="resetPassword"
              name="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              disabled={loading}
            />
          </div>

          <div className="field">
            <label htmlFor="resetConfirmPassword">
              Konfirmasi kata sandi baru
            </label>
            <PasswordInput
              id="resetConfirmPassword"
              name="confirmPassword"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={loading}
          >
            {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
          </button>
        </form>
      )}
    </div>
  );
}