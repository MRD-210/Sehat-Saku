"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import SmartAlert from "../../components/SmartAlert";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setMessage("Konfigurasi sistem belum siap. Periksa pengaturan Supabase.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    setSubmitting(true);
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
    setSubmitting(false);

    if (error) {
      setMessage(error.message || "Permintaan pemulihan kata sandi belum berhasil dikirim.");
      return;
    }

    setMessage("Jika alamat email terdaftar, tautan pemulihan akan dikirim ke email tersebut.");
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Lupa kata sandi?</h1>
        <p className="muted" style={{ marginBottom: "18px" }}>
          Masukkan email akun Sehat Saku untuk meminta tautan pemulihan kata sandi.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="recoveryEmail">Email</label>
            <input
              id="recoveryEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="control"
              placeholder="nama@email.com"
            />
          </div>

          {message && <div className="alert alert-info" role="status">{message}</div>}

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: "100%" }}>
            {submitting ? "Mengirim..." : "Kirim tautan pemulihan"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "16px", textAlign: "center" }}>
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Kembali ke halaman masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
