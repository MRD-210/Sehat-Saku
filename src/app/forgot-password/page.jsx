"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import PasswordInput from "../../components/PasswordInput";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState("email"); // "email" | "otp" | "password"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);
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
    window.addEventListener("storage", onLang);
    return () => {
      window.removeEventListener("ss-lang-change", onLang);
      window.removeEventListener("storage", onLang);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const isEn = lang === "en";

  async function handleSendOtp(e) {
    e?.preventDefault();
    setError("");
    setMessage("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError(
        isEn
          ? "Please enter a valid email address."
          : "Silakan masukkan alamat email yang valid."
      );
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail
      );

      if (resetError) {
        setError(
          resetError.message ||
            (isEn
              ? "Failed to send OTP code. Please check your email."
              : "Gagal mengirim kode OTP. Periksa kembali email Anda.")
        );
        return;
      }

      setEmail(trimmedEmail);
      setOtp("");
      setStep("otp");
      setCooldown(30);
      setMessage(
        isEn
          ? `A 6-digit OTP code has been sent to ${trimmedEmail}. Please check your inbox (check spam).`
          : `Kode OTP 6 digit telah dikirim ke ${trimmedEmail}. Silakan cek kotak masuk Anda (cek di spam).`
      );
    } catch (err) {
      setError(
        err?.message ||
          (isEn
            ? "An error occurred while sending the OTP code."
            : "Terjadi kesalahan saat mengirim kode OTP.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError(
        isEn
          ? "OTP code must be exactly 6 digits."
          : "Kode OTP harus terdiri dari 6 digit angka."
      );
      return;
    }

    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: cleanOtp,
        type: "recovery",
      });

      if (verifyError) {
        setError(
          isEn
            ? "Invalid or expired OTP code. Please try again or request a new code."
            : "Kode OTP tidak valid atau sudah kedaluwarsa. Coba lagi atau kirim ulang kode."
        );
        return;
      }

      setStep("password");
      setMessage(
        isEn
          ? "OTP verified. Please enter your new password."
          : "OTP terverifikasi. Silakan masukkan kata sandi baru Anda."
      );
    } catch (err) {
      setError(
        err?.message ||
          (isEn
            ? "Failed to verify OTP code."
            : "Gagal memverifikasi kode OTP.")
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(e) {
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
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(
          updateError.message ||
            (isEn
              ? "Failed to update password."
              : "Gagal memperbarui kata sandi.")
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
          {isEn ? "Account Recovery" : "Pemulihan Akun"}
        </span>
        <span className="badge">Sehat Saku</span>
      </div>

      <h1 className="title-lg" style={{ marginTop: 12, marginBottom: 6 }}>
        {step === "email"
          ? isEn
            ? "Forgot Password"
            : "Lupa Kata Sandi"
          : step === "otp"
          ? isEn
            ? "Enter 6-Digit OTP"
            : "Masukkan OTP 6 Digit"
          : isEn
          ? "Reset Password"
          : "Atur Ulang Kata Sandi"}
      </h1>

      <p className="muted" style={{ marginBottom: 20 }}>
        {step === "email"
          ? isEn
            ? "Enter your account email. We will send a 6-digit OTP code to reset your password."
            : "Masukkan email akun Anda. Kami akan mengirim kode OTP 6 digit untuk mengatur ulang kata sandi."
          : step === "otp"
          ? isEn
            ? `Enter the 6-digit code sent to ${email} (check spam).`
            : `Masukkan 6 digit kode yang dikirim ke ${email} (cek di spam).`
          : isEn
          ? "Enter a new password for your Sehat Saku account."
          : "Masukkan kata sandi baru untuk akun Sehat Saku Anda."}
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-info">{message}</div>}

      {step === "email" && (
        <form onSubmit={handleSendOtp}>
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
              ? "Send 6-Digit OTP"
              : "Kirim Kode OTP 6 Digit"}
          </button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtp}>
          <div className="field">
            <label htmlFor="forgotOtp">
              {isEn ? "OTP Code (6 digits)" : "Kode OTP (6 digit)"}
            </label>
            <input
              id="forgotOtp"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoFocus
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="control"
              placeholder="000000"
              disabled={loading}
              style={{
                letterSpacing: "0.35em",
                fontSize: "20px",
                fontWeight: 700,
                textAlign: "center",
              }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginBottom: 10 }}
            disabled={loading || otp.length !== 6}
          >
            {loading
              ? isEn
                ? "Verifying..."
                : "Memverifikasi..."
              : isEn
              ? "Verify OTP"
              : "Verifikasi OTP"}
          </button>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={loading || cooldown > 0}
              onClick={handleSendOtp}
            >
              {cooldown > 0
                ? isEn
                  ? `Resend (${cooldown}s)`
                  : `Kirim ulang (${cooldown}d)`
                : isEn
                ? "Resend OTP"
                : "Kirim ulang OTP"}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ flex: 1 }}
              disabled={loading}
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
                setMessage("");
              }}
            >
              {isEn ? "Change email" : "Ganti email"}
            </button>
          </div>
        </form>
      )}

      {step === "password" && (
        <form onSubmit={handleUpdatePassword}>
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

      <p className="muted" style={{ marginTop: 16, textAlign: "center" }}>
        {isEn ? "Remembered your password?" : "Sudah ingat kata sandi?"}{" "}
        <Link href="/login">
          {isEn ? "Back to Sign In" : "Kembali ke Masuk"}
        </Link>
      </p>
    </div>
  );
}