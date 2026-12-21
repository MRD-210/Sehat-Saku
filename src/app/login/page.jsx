"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg("Konfigurasi Supabase belum diatur pada .env.local.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg("Email atau kata sandi belum sesuai.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="auth-wrap">
      <div className="panel">
        <h1 className="title-lg">Masuk ke Sehat Saku</h1>
        <p className="muted" style={{ marginBottom: "20px" }}>
          Data kesehatan pribadi hanya dapat diakses setelah masuk.
        </p>

        {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="loginEmail">Email</label>
            <input
              id="loginEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="control"
              placeholder="nama@email.com"
            />
          </div>

          <div className="field">
            <label htmlFor="loginPassword">Kata sandi</label>
            <input
              id="loginPassword"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: "100%" }}>
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "18px", textAlign: "center" }}>
          Belum punya akun?{" "}
          <Link href="/register" style={{ color: "var(--accent)", fontWeight: 600 }}>
            Buat Akun
          </Link>
        </p>
      </div>
    </div>
  );
}