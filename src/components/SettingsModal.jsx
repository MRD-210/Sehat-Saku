"use client";

import { useEffect, useState } from "react";

export default function SettingsModal({
  open,
  onClose,
  profileName = "",
  nickname = "",
  onUpdateNickname,
  avatarUrl = "",
  onUpdateAvatar,
  phoneNumber = "",
  email = "",
  onSaveProfile,
  onChangeEmail,
  onChangePassword,
  onLogout,
  onDeleteAccount,
  theme = "light",
  onChangeTheme,
  lang = "id",
  onChangeLang,
}) {
  const isEn = lang === "en";

  const [nameInput, setNameInput] = useState(profileName);
  const [nicknameInput, setNicknameInput] = useState(nickname);
  const [phoneInput, setPhoneInput] = useState(phoneNumber);
  const [emailInput, setEmailInput] = useState(email);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (open) {
      setNameInput(profileName || "");
      setNicknameInput(nickname || "");
      setPhoneInput(phoneNumber || "");
      setEmailInput(email || "");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback("");
    }
  }, [open, profileName, nickname, phoneNumber, email]);

  if (!open) return null;

  function handleAvatarChange(e) {
    setFeedback("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFeedback(
        isEn ? "Please choose an image file (JPG, PNG, WEBP)." : "Pilih file gambar (JPG, PNG, WEBP)."
      );
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFeedback(
        isEn ? "Profile photo size must be 2 MB or less." : "Ukuran foto profil maksimal 2 MB."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && onUpdateAvatar) {
        onUpdateAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar() {
    setFeedback("");
    if (onUpdateAvatar) {
      onUpdateAvatar("");
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setFeedback("");

    const trimmedName = nameInput.trim();
    if (!trimmedName) {
      setFeedback(isEn ? "Full name cannot be empty." : "Nama lengkap tidak boleh kosong.");
      return;
    }

    if (onUpdateNickname) {
      onUpdateNickname(nicknameInput.trim());
    }

    if (onSaveProfile) {
      await onSaveProfile(trimmedName, phoneInput.trim());
    }
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setFeedback("");

    const trimmedEmail = emailInput.trim();
    if (!trimmedEmail || trimmedEmail === email) {
      setFeedback(isEn ? "Enter a new email address." : "Masukkan alamat email baru.");
      return;
    }

    if (onChangeEmail) {
      await onChangeEmail(trimmedEmail);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setFeedback("");

    if (newPassword.length < 6) {
      setFeedback(
        isEn ? "Password must be at least 6 characters." : "Kata sandi minimal 6 karakter."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback(
        isEn ? "Password confirmation does not match." : "Konfirmasi kata sandi tidak cocok."
      );
      return;
    }

    if (onChangePassword) {
      await onChangePassword(newPassword);
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  const initialLetter = (nicknameInput || nameInput || email || "U").trim().charAt(0).toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settingsModalTitle"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 100,
        overflowY: "auto",
      }}
    >
      <div
        className="panel"
        style={{
          width: "100%",
          maxWidth: "540px",
          maxHeight: "90vh",
          overflowY: "auto",
          margin: "auto",
        }}
      >
        <div className="panel-header">
          <h2 id="settingsModalTitle" className="title-lg" style={{ margin: 0 }}>
            {isEn ? "Profile & Settings" : "Profil dan Pengaturan"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: "6px 12px", fontSize: "13px" }}
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>

        {feedback && (
          <div
            style={{
              marginBottom: "14px",
              padding: "10px 12px",
              borderRadius: "8px",
              backgroundColor: "rgba(220, 38, 38, 0.1)",
              color: "#b91c1c",
              fontSize: "13px",
            }}
          >
            {feedback}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} style={{ marginBottom: "20px" }}>
          <h3 className="title-md" style={{ marginBottom: "10px" }}>
            {isEn ? "Account & Call Name" : "Akun & Nama Panggilan"}
          </h3>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "14px",
              flexWrap: "wrap",
            }}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={nicknameInput || nameInput || "Avatar"}
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "9999px",
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                aria-hidden="true"
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "9999px",
                  backgroundColor: "var(--surface-active, #e2e8f0)",
                  color: "var(--ink)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                {initialLetter}
              </div>
            )}

            <div style={{ flex: "1 1 200px" }}>
              <label htmlFor="settingsAvatarUpload" style={{ display: "block", marginBottom: "4px" }}>
                {isEn ? "Custom profile photo" : "Foto profil custom"}
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                <input
                  id="settingsAvatarUpload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="control"
                  style={{ flex: "1 1 160px" }}
                />
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="btn btn-secondary"
                    style={{ padding: "6px 10px", fontSize: "12px" }}
                  >
                    {isEn ? "Remove" : "Hapus"}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="settingsNickname">
                {isEn ? "Nickname" : "Nama panggilan"}
              </label>
              <input
                id="settingsNickname"
                type="text"
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder={isEn ? "Example: Maan" : "Contoh: Maan"}
                className="control"
              />
            </div>

            <div className="field">
              <label htmlFor="settingsPhone">
                {isEn ? "Phone number" : "Nomor telepon"}
              </label>
              <input
                id="settingsPhone"
                type="text"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="0812-0000-0000"
                className="control"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="settingsFullName">
              {isEn ? "Full name" : "Nama lengkap"}
            </label>
            <input
              id="settingsFullName"
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="control"
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary">
              {isEn ? "Save profile" : "Simpan profil"}
            </button>
          </div>
        </form>

        <hr style={{ border: "none", borderTop: "1px solid var(--border, #e2e8f0)", margin: "16px 0" }} />

        <form onSubmit={handleEmailSubmit} style={{ marginBottom: "20px" }}>
          <h3 className="title-md" style={{ marginBottom: "10px" }}>
            {isEn ? "Email" : "Email"}
          </h3>
          <div className="field">
            <label htmlFor="settingsEmail">
              {isEn ? "Account email" : "Email akun"}
            </label>
            <input
              id="settingsEmail"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="control"
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-secondary">
              {isEn ? "Update email" : "Perbarui email"}
            </button>
          </div>
        </form>

        <hr style={{ border: "none", borderTop: "1px solid var(--border, #e2e8f0)", margin: "16px 0" }} />

        <form onSubmit={handlePasswordSubmit} style={{ marginBottom: "20px" }}>
          <h3 className="title-md" style={{ marginBottom: "10px" }}>
            {isEn ? "Password" : "Kata Sandi"}
          </h3>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="settingsNewPassword">
                {isEn ? "New password" : "Kata sandi baru"}
              </label>
              <input
                id="settingsNewPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="control"
              />
            </div>
            <div className="field">
              <label htmlFor="settingsConfirmPassword">
                {isEn ? "Confirm password" : "Konfirmasi kata sandi"}
              </label>
              <input
                id="settingsConfirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="control"
              />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-secondary">
              {isEn ? "Update password" : "Perbarui kata sandi"}
            </button>
          </div>
        </form>

        <hr style={{ border: "none", borderTop: "1px solid var(--border, #e2e8f0)", margin: "16px 0" }} />

        <div style={{ marginBottom: "20px" }}>
          <h3 className="title-md" style={{ marginBottom: "10px" }}>
            {isEn ? "Appearance & Language" : "Tampilan & Bahasa"}
          </h3>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="settingsTheme">{isEn ? "Theme" : "Tema"}</label>
              <select
                id="settingsTheme"
                value={theme}
                onChange={(e) => onChangeTheme && onChangeTheme(e.target.value)}
                className="control"
              >
                <option value="light">{isEn ? "Light" : "Terang"}</option>
                <option value="dark">{isEn ? "Dark" : "Gelap"}</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="settingsLang">{isEn ? "Language" : "Bahasa"}</label>
              <select
                id="settingsLang"
                value={lang}
                onChange={(e) => onChangeLang && onChangeLang(e.target.value)}
                className="control"
              >
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border, #e2e8f0)", margin: "16px 0" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button type="button" onClick={onLogout} className="btn btn-secondary">
            {isEn ? "Sign out" : "Keluar"}
          </button>
          <button type="button" onClick={onDeleteAccount} className="btn btn-danger">
            {isEn ? "Delete account" : "Hapus akun"}
          </button>
        </div>
      </div>
    </div>
  );
}