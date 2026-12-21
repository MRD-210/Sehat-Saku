"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg("Konfigurasi Supabase belum diatur pada .env.local.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi belum sama.");
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg("Pendaftaran belum berhasil. Periksa kembali email dan kata sandi Anda.");
      return;
    }

    if (data?.session) {
      router.push("/dashboard");
      return;
    }

    router.push(`/verify-email?email=${encodeURIComponent(email.trim())}`);
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Buat Akun Sehat Saku</h1>
        <p className="muted" style={{ marginBottom: "20px" }}>
          Simpan catatan dan dokumen kesehatan pribadi dalam satu akun.
        </p>

        {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="fullName">Nama lengkap</label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="control"
              placeholder="Contoh: Sari Wulandari"
            />
          </div>

          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="control"
              placeholder="nama@email.com"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Kata sandi</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
            />
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Ulangi kata sandi</label>
            <input
              id="confirmPassword"
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="control"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: "100%" }}>
            {submitting ? "Membuat akun..." : "Buat Akun"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "18px", textAlign: "center" }}>
          Sudah punya akun?{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}