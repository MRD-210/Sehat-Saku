"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const redirectTo = `${origin}/reset-password`;

      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo,
        });

      if (resetError) {
        setError(
          resetError.message ||
            "Gagal mengirim tautan reset kata sandi. Periksa kembali email Anda."
        );
        return;
      }

      setMessage(
        "Tautan reset kata sandi sekali klik telah dikirim. Cek kotak masuk atau folder spam Anda."
      );
    } catch (err) {
      setError(
        err?.message || "Terjadi kesalahan saat mengirim tautan reset."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel auth-card">
      <div className="auth-head-row">
        <span className="eyebrow" style={{ marginBottom: 0 }}>
          Pemulihan Akun
        </span>
        <span className="badge">Sehat Saku</span>
      </div>

      <h1 className="title-lg" style={{ marginTop: 12, marginBottom: 6 }}>
        Lupa Kata Sandi
      </h1>
      <p className="muted" style={{ marginBottom: 20 }}>
        Masukkan email akun Anda. Kami akan mengirim tautan sekali klik untuk mengatur ulang kata sandi.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="forgotEmail">Email</label>
          <input
            id="forgotEmail"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="control"
            placeholder="nama@email.com"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={loading}
        >
          {loading ? "Mengirim..." : "Kirim Tautan Sekali Klik"}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 16, textAlign: "center" }}>
        Sudah ingat kata sandi? <Link href="/login">Kembali ke Masuk</Link>
      </p>
    </div>
  );
}