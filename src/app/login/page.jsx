"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import SmartAlert from "../../components/SmartAlert";
import PasswordInput from "../../components/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    let active = true;
    async function checkExistingSession() {
      if (!isSupabaseConfigured || !supabase) return;
      const { data } = await supabase.auth.getSession();
      if (active && data?.session?.user) {
        router.replace("/dashboard");
      }
    }
    checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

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

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setErrorInfo({
        message: "Format email belum benar.",
        solution: "Gunakan format email yang valid, contoh: nama@email.com.",
        isSystemError: false,
      });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });
    setSubmitting(false);

    if (error) {
      setErrorInfo({
        message: "Email atau kata sandi tidak cocok.",
        solution: "Periksa kembali email dan kata sandi Anda lalu coba lagi.",
        isSystemError: false,
      });
      return;
    }

    router.replace("/dashboard");
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Masuk ke Sehat Saku</h1>
        <p className="muted" style={{ marginBottom: "18px" }}>
          Gunakan email dan kata sandi Anda.
        </p>

        <SmartAlert error={errorInfo} />

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="loginEmail">Email</label>
            <input
              id="loginEmail"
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
            <label htmlFor="loginPassword">Kata sandi</label>
            <PasswordInput
              id="loginPassword"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
              placeholder="Masukkan kata sandi"
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-4px", marginBottom: "12px" }}>
            <Link href="/forgot-password" style={{ color: "var(--accent)", fontSize: "13px", fontWeight: 600 }}>
              Lupa kata sandi?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "6px" }}
          >
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "16px", textAlign: "center" }}>
          Belum punya akun?{" "}
          <Link href="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Buat Akun
          </Link>
        </p>
      </div>
    </div>
  );
}