"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import OtpBoxes from "../../components/OtpBoxes";

const RESEND_COOLDOWN_SECONDS = 60;
const UNREGISTERED_EMAIL_MESSAGE = "Email belum terdaftar di Sehat Saku";

function EyeToggleIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
        <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
        <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
        <path d="m2 2 20 20" />
      </svg>
    );
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PasswordInputWithToggle({
  id,
  required,
  minLength,
  value,
  onChange,
  disabled,
  placeholder,
}) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi";

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        required={required}
        minLength={minLength}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className="control"
        style={{ width: "100%", paddingRight: "44px" }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={label}
        title={label}
        style={{
          position: "absolute",
          right: "8px",
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 2,
          width: "32px",
          height: "32px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
          borderRadius: "6px",
          backgroundColor: "transparent",
          color: "var(--ink, #0f172a)",
          opacity: 0.78,
          cursor: disabled ? "not-allowed" : "pointer",
        }}
      >
        <EyeToggleIcon visible={visible} />
      </button>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();

  // Tahap: "email" | "otp" | "password"
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  async function verifyEmailRegistered(cleanedEmail) {
    const res = await fetch("/api/auth/check-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanedEmail }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || "Gagal memeriksa status email.");
    }
    return Boolean(data?.exists);
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg("Konfigurasi sistem belum siap.");
      return;
    }

    const cleanedEmail = email.trim().toLowerCase();
    if (!cleanedEmail) {
      setErrorMsg("Masukkan alamat email akun Anda.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const isRegistered = await verifyEmailRegistered(cleanedEmail);
      if (!isRegistered) {
        setLoading(false);
        setErrorMsg(UNREGISTERED_EMAIL_MESSAGE);
        return;
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(err?.message || "Gagal memeriksa status email.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanedEmail);
    setLoading(false);

    if (error) {
      setErrorMsg(error.message || "Gagal mengirim kode OTP. Coba lagi.");
      return;
    }

    setEmail(cleanedEmail);
    setOtpCode("");
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    setStep("otp");
    setSuccessMsg(`Kode OTP telah dikirim ke ${cleanedEmail}.`);
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg("Konfigurasi sistem belum siap.");
      return;
    }

    const cleanedToken = otpCode.replace(/\D/g, "");
    if (cleanedToken.length < 6) {
      setErrorMsg("Masukkan 6 digit kode OTP secara lengkap.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: cleanedToken,
      type: "recovery",
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message || "Kode OTP salah atau sudah kedaluwarsa.");
      return;
    }

    setResendCooldown(0);
    setStep("password");
    setSuccessMsg("Kode OTP terverifikasi. Silakan buat kata sandi baru.");
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg("Konfigurasi sistem belum siap.");
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg("Kata sandi minimal 8 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setLoading(false);

    if (error) {
      setErrorMsg(error.message || "Gagal memperbarui kata sandi.");
      return;
    }

    setSuccessMsg("Kata sandi berhasil diperbarui. Mengarahkan ke halaman masuk...");
    setTimeout(() => {
      router.replace("/login");
    }, 1200);
  }

  async function handleResendOtp() {
    if (!isSupabaseConfigured || !supabase || !email.trim() || resendCooldown > 0) return;
    const cleanedEmail = email.trim().toLowerCase();

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const isRegistered = await verifyEmailRegistered(cleanedEmail);
      if (!isRegistered) {
        setLoading(false);
        setErrorMsg(UNREGISTERED_EMAIL_MESSAGE);
        return;
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg(err?.message || "Gagal memeriksa status email.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanedEmail);
    setLoading(false);

    if (error) {
      setErrorMsg(error.message || "Gagal mengirim ulang kode OTP.");
      return;
    }

    setOtpCode("");
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    setSuccessMsg("Kode OTP baru telah dikirim ke email Anda.");
  }

  return (
    <main
      className="auth-shell"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "20px 16px",
        minHeight: "auto",
      }}
    >
      <div
        className="panel auth-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          margin: "0 auto",
        }}
      >
        <h1 className="title-lg" style={{ marginBottom: "6px" }}>
          {step === "email" && "Lupa Kata Sandi"}
          {step === "otp" && "Verifikasi Kode OTP"}
          {step === "password" && "Buat Kata Sandi Baru"}
        </h1>
        <p className="muted" style={{ marginTop: 0, marginBottom: "18px" }}>
          {step === "email" &&
            "Masukkan email akun Anda untuk menerima kode OTP 6 digit."}
          {step === "otp" &&
            `Masukkan kode OTP 6 digit yang dikirim ke ${email}.`}
          {step === "password" &&
            "Masukkan kata sandi baru untuk akun Sehat Saku Anda."}
        </p>

        {errorMsg && (
          <div
            role="alert"
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              marginBottom: "14px",
              fontSize: "13px",
              background: "rgba(239, 68, 68, 0.1)",
              color: "#b91c1c",
              border: "1px solid rgba(239, 68, 68, 0.25)",
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              marginBottom: "14px",
              fontSize: "13px",
              background: "rgba(16, 185, 129, 0.1)",
              color: "#047857",
              border: "1px solid rgba(16, 185, 129, 0.25)",
            }}
          >
            {successMsg}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleSendOtp}>
            <div className="field">
              <label htmlFor="resetEmail">Email</label>
              <input
                id="resetEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="control"
                placeholder="nama@email.com"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "8px" }}
            >
              {loading ? "Mengirim..." : "Kirim Kode OTP"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp}>
            <div className="field" style={{ marginBottom: "18px" }}>
              <label
                style={{
                  display: "block",
                  textAlign: "center",
                  marginBottom: "12px",
                }}
              >
                Kode OTP
              </label>
              <OtpBoxes
                length={6}
                value={otpCode}
                onChange={setOtpCode}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length < 6}
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              {loading ? "Memverifikasi..." : "Verifikasi Kode"}
            </button>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "14px",
                fontSize: "13px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setOtpCode("");
                  setResendCooldown(0);
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                disabled={loading}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: "inherit",
                  textDecoration: "underline",
                }}
              >
                Ganti email
              </button>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={loading || resendCooldown > 0}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: loading || resendCooldown > 0 ? "not-allowed" : "pointer",
                  color: "inherit",
                  opacity: resendCooldown > 0 ? 0.6 : 1,
                  textDecoration: resendCooldown > 0 ? "none" : "underline",
                }}
              >
                {resendCooldown > 0
                  ? `Kirim ulang OTP (${resendCooldown}s)`
                  : "Kirim ulang OTP"}
              </button>
            </div>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleUpdatePassword}>
            <div className="field">
              <label htmlFor="newPass">Kata sandi baru</label>
              <PasswordInputWithToggle
                id="newPass"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={loading}
                placeholder="Minimal 8 karakter"
              />
            </div>

            <div className="field">
              <label htmlFor="confirmPass">Konfirmasi kata sandi baru</label>
              <PasswordInputWithToggle
                id="confirmPass"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                placeholder="Ulangi kata sandi baru"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "8px" }}
            >
              {loading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
            </button>
          </form>
        )}

        <div style={{ marginTop: "16px", textAlign: "center", fontSize: "13px" }}>
          <Link href="/login">Kembali ke halaman masuk</Link>
        </div>
      </div>
    </main>
  );
}