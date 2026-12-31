"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import SmartAlert from "../../components/SmartAlert";
import PasswordInput from "../../components/PasswordInput";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorInfo(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorInfo({
        message: "Konfigurasi sistem belum siap.",
        solution: "Hubungi CS untuk bantuan konfigurasi.",
        isSystemError: true,
      });
      return;
    }

    if (password.length < 8) {
      setErrorInfo({
        message: "Kata sandi minimal 8 karakter.",
        solution: "Gunakan kombinasi huruf dan angka minimal 8 karakter.",
        isSystemError: false,
      });
      return;
    }

    if (password !== confirmPassword) {
      setErrorInfo({
        message: "Kata sandi tidak sama.",
        solution: "Pastikan kolom Ulangi kata sandi sama persis dengan Kata sandi.",
        isSystemError: false,
      });
      return;
    }

    setSubmitting(true);
    const trimmedEmail = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    setSubmitting(false);

    const alreadyRegistered =
      Boolean(error && /already|registered|exists/i.test(error.message || "")) ||
      Boolean(
        !error &&
          data?.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
      );

    if (alreadyRegistered) {
      setErrorInfo({
        message: "Email ini sudah terdaftar di Sehat Saku.",
        solution: "Gunakan halaman Masuk dengan email tersebut atau gunakan alamat email lain.",
        isSystemError: false,
      });
      return;
    }

    if (error) {
      setErrorInfo({
        message: "Pendaftaran belum berhasil.",
        solution: "Periksa format email atau coba lagi beberapa saat.",
        isSystemError: false,
      });
      return;
    }

    if (data?.session) {
      router.replace("/dashboard");
      return;
    }

    router.replace(`/verify-email?email=${encodeURIComponent(trimmedEmail)}`);
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Buat Akun Sehat Saku</h1>
        <p className="muted" style={{ marginBottom: "18px" }}>
          Simpan riwayat kesehatan Anda dalam satu akun.
        </p>

        <SmartAlert error={errorInfo} />

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="regName">Nama lengkap (wajib)</label>
            <input
              id="regName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="control"
              placeholder="Nama lengkap Anda"
            />
          </div>

          <div className="field">
            <label htmlFor="regEmail">Email (wajib)</label>
            <input
              id="regEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="control"
              placeholder="nama@email.com"
            />
          </div>

          <div className="field">
            <label htmlFor="regPassword">Kata sandi (wajib)</label>
            <PasswordInput
              id="regPassword"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
              placeholder="Minimal 8 karakter"
            />
          </div>

          <div className="field">
            <label htmlFor="regConfirmPassword">Ulangi kata sandi (wajib)</label>
            <PasswordInput
              id="regConfirmPassword"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="control"
              placeholder="Ketik ulang kata sandi"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "6px" }}
          >
            {submitting ? "Membuat akun..." : "Buat Akun"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "16px", textAlign: "center" }}>
          Sudah punya akun?{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}