"use client";

import { useEffect, useState } from "react";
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
    setErrorInfo(null);

    if (!isSupabaseConfigured || !supabase) {
      setErrorInfo({
        message: isEn ? "System configuration is not ready." : "Konfigurasi sistem belum siap.",
        solution: isEn
          ? "Contact support for configuration assistance."
          : "Hubungi CS untuk bantuan konfigurasi.",
        isSystemError: true,
      });
      return;
    }

    if (password.length < 8) {
      setErrorInfo({
        message: isEn ? "Password must be at least 8 characters." : "Kata sandi minimal 8 karakter.",
        solution: isEn
          ? "Use a combination of letters and numbers, at least 8 characters."
          : "Gunakan kombinasi huruf dan angka minimal 8 karakter.",
        isSystemError: false,
      });
      return;
    }

    if (password !== confirmPassword) {
      setErrorInfo({
        message: isEn ? "Passwords do not match." : "Kata sandi tidak sama.",
        solution: isEn
          ? "Make sure Confirm password matches Password exactly."
          : "Pastikan kolom Ulangi kata sandi sama persis dengan Kata sandi.",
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
        message: isEn
          ? "This email is already registered on Sehat Saku."
          : "Email ini sudah terdaftar di Sehat Saku.",
        solution: isEn
          ? "Use the Sign In page with this email or register with another address."
          : "Gunakan halaman Masuk dengan email tersebut atau gunakan alamat email lain.",
        isSystemError: false,
      });
      return;
    }

    if (error) {
      setErrorInfo({
        message: isEn ? "Registration was not successful." : "Pendaftaran belum berhasil.",
        solution: isEn
          ? "Check your email format or try again in a moment."
          : "Periksa format email atau coba lagi beberapa saat.",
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
        <h1 className="title-lg">{isEn ? "Create a Sehat Saku Account" : "Buat Akun Sehat Saku"}</h1>
        <p className="muted" style={{ marginBottom: "18px" }}>
          {isEn
            ? "Keep your health records in one account."
            : "Simpan riwayat kesehatan Anda dalam satu akun."}
        </p>

        <SmartAlert error={errorInfo} isEn={isEn} />

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="regName">
              {isEn ? "Full name (required)" : "Nama lengkap (wajib)"}
            </label>
            <input
              id="regName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="control"
              placeholder={isEn ? "Your full name" : "Nama lengkap Anda"}
            />
          </div>

          <div className="field">
            <label htmlFor="regEmail">{isEn ? "Email (required)" : "Email (wajib)"}</label>
            <input
              id="regEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="control"
              placeholder={isEn ? "name@email.com" : "nama@email.com"}
            />
          </div>

          <div className="field">
            <label htmlFor="regPassword">
              {isEn ? "Password (required)" : "Kata sandi (wajib)"}
            </label>
            <PasswordInput
              id="regPassword"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
              placeholder={isEn ? "At least 8 characters" : "Minimal 8 karakter"}
            />
          </div>

          <div className="field">
            <label htmlFor="regConfirmPassword">
              {isEn ? "Confirm password (required)" : "Ulangi kata sandi (wajib)"}
            </label>
            <PasswordInput
              id="regConfirmPassword"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="control"
              placeholder={isEn ? "Re-enter password" : "Ketik ulang kata sandi"}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "6px" }}
          >
            {submitting
              ? isEn
                ? "Creating account..."
                : "Membuat akun..."
              : isEn
              ? "Create Account"
              : "Buat Akun"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: "16px", textAlign: "center" }}>
          {isEn ? "Already have an account?" : "Sudah punya akun?"}{" "}
          <Link href="/login" style={{ color: "var(--accent)", fontWeight: 600 }}>
            {isEn ? "Sign In" : "Masuk"}
          </Link>
        </p>
      </div>
    </div>
  );
}