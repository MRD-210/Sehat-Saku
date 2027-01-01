"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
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

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const redirectTo = `${origin}/reset-password`;

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });

      if (resetError) {
        setError(
          resetError.message ||
            (isEn
              ? "Failed to send the password reset link. Please check your email."
              : "Gagal mengirim tautan reset kata sandi. Periksa kembali email Anda.")
        );
        return;
      }

      setMessage(
        isEn
          ? "A one-click password reset link has been sent. Check your inbox or spam folder."
          : "Tautan reset kata sandi sekali klik telah dikirim. Cek kotak masuk atau folder spam Anda."
      );
    } catch (err) {
      setError(
        err?.message ||
          (isEn
            ? "An error occurred while sending the reset link."
            : "Terjadi kesalahan saat mengirim tautan reset.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel auth-card">
      <div className="auth-head-row">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          {isEn ? "Account Recovery" : "Pemulihan Akun"}
        </span>
        <span className="badge">Sehat Saku</span>
      </div>

      <h1 className="title-lg" style={{ marginTop: 12, marginBottom: 6 }}>
        {isEn ? "Forgot Password" : "Lupa Kata Sandi"}
      </h1>
      <p className="muted" style={{ marginBottom: 20 }}>
        {isEn
          ? "Enter your account email. We will send a one-click link to reset your password."
          : "Masukkan email akun Anda. Kami akan mengirim tautan sekali klik untuk mengatur ulang kata sandi."}
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="forgotEmail">{isEn ? "Email" : "Email"}</label>
          <input
            id="forgotEmail"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="control"
            placeholder={isEn ? "name@email.com" : "nama@email.com"}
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
              ? "Sending..."
              : "Mengirim..."
            : isEn
            ? "Send One-Click Link"
            : "Kirim Tautan Sekali Klik"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 16, textAlign: "center" }}>
        {isEn ? "Remembered your password?" : "Sudah ingat kata sandi?"}{" "}
        <Link href="/login">
          {isEn ? "Back to Sign In" : "Kembali ke Masuk"}
        </Link>
      </p>
    </div>
  );
}