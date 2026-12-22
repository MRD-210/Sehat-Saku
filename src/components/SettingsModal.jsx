"use client";

import { useState, useEffect } from "react";

export default function SettingsModal({
  open,
  onClose,
  profileName,
  phoneNumber,
  email,
  onSaveProfile,
  onChangeEmail,
  onChangePassword,
  onLogout,
  onDeleteAccount,
  theme,
  onChangeTheme,
  lang,
  onChangeLang,
}) {
  const [section, setSection] = useState("account");
  const [nameInput, setNameInput] = useState(profileName || "");
  const [phoneInput, setPhoneInput] = useState(phoneNumber || "");
  const [saving, setSaving] = useState(false);

  const [emailFormOpen, setEmailFormOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [passFormOpen, setPassFormOpen] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [passError, setPassError] = useState("");

  useEffect(() => {
    setNameInput(profileName || "");
    setPhoneInput(phoneNumber || "");
    setEmailFormOpen(false);
    setPassFormOpen(false);
    setNewEmail("");
    setNewPass("");
    setPassError("");
  }, [profileName, phoneNumber, open]);

  if (!open) return null;

  const isEn = lang === "en";

  async function handleSave(e) {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setSaving(true);
    await onSaveProfile(nameInput.trim(), phoneInput.trim());
    setSaving(false);
  }

  async function handleEmailSubmit(e) {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setSaving(true);
    await onChangeEmail(newEmail.trim().toLowerCase());
    setSaving(false);
    setEmailFormOpen(false);
    setNewEmail("");
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    const hasLetter = /[A-Za-z]/.test(newPass);
    const hasNumber = /\d/.test(newPass);
    if (newPass.length < 8 || !hasLetter || !hasNumber) {
      setPassError(
        isEn
          ? "Use letters and numbers, at least 8 characters."
          : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."
      );
      return;
    }
    setPassError("");
    setSaving(true);
    await onChangePassword(newPass);
    setSaving(false);
    setPassFormOpen(false);
    setNewPass("");
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--bg, #f4f7f6)",
        zIndex: 120,
        overflowY: "auto",
        padding: "24px 20px 48px",
      }}
      role="dialog"
      aria-modal="true"
    >
      <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h1 className="title-lg" style={{ margin: 0 }}>
              {isEn ? "Profile & Settings" : "Profil dan Pengaturan"}
            </h1>
            <p className="muted">
              {profileName} • {email}
            </p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            ← {isEn ? "Back to dashboard" : "Kembali ke dashboard"}
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            alignItems: "start",
          }}
        >
          <div className="panel" style={{ padding: "14px" }}>
            <div className="sidebar-nav">
              <button
                type="button"
                onClick={() => setSection("account")}
                className={section === "account" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
              >
                <span>{isEn ? "Account data" : "Data akun"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSection("accessibility")}
                className={section === "accessibility" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
              >
                <span>{isEn ? "Accessibility" : "Aksesibilitas"}</span>
              </button>
            </div>
          </div>

          <div style={{ gridColumn: "span 3", display: "flex", flexDirection: "column", gap: "18px" }}>
            {section === "account" && (
              <>
                <div className="panel">
                  <h2 className="title-md" style={{ marginBottom: "4px" }}>
                    {isEn ? "Account data" : "Data akun"}
                  </h2>
                  <p className="muted" style={{ marginBottom: "18px" }}>
                    {isEn
                      ? "Your name is shown on Home and at the top of the app."
                      : "Nama Anda ditampilkan di beranda dan di bagian atas aplikasi."}
                  </p>

                  <form onSubmit={handleSave}>
                    <div className="field">
                      <label htmlFor="pdfFullName">
                        {isEn ? "Full name (required)" : "Nama lengkap (wajib)"}
                      </label>
                      <input
                        id="pdfFullName"
                        type="text"
                        required
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        className="control"
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="pdfPhone">
                        {isEn ? "Phone number (optional)" : "Nomor telepon (opsional)"}
                      </label>
                      <input
                        id="pdfPhone"
                        type="text"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="control"
                        placeholder="0812-3456-7890"
                      />
                      <div className="visit-meta" style={{ marginTop: "6px" }}>
                        {isEn ? "Only visible to you." : "Hanya dapat dilihat oleh Anda."}
                      </div>
                    </div>

                    <button type="submit" disabled={saving} className="btn btn-primary">
                      {saving
                        ? isEn
                          ? "Saving..."
                          : "Menyimpan..."
                        : isEn
                        ? "Save Changes"
                        : "Simpan Perubahan"}
                    </button>
                  </form>

                  <div
                    style={{
                      borderTop: "1px solid var(--line)",
                      marginTop: "22px",
                      paddingTop: "18px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "14px" }}>Email</div>
                        <div className="muted">{email}</div>
                      </div>
                      <span className="badge" style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>
                        ✓ {isEn ? "Verified" : "Terverifikasi"}
                      </span>
                    </div>
                    <div style={{ marginTop: "10px" }}>
                      {!emailFormOpen ? (
                        <button
                          type="button"
                          onClick={() => setEmailFormOpen(true)}
                          className="btn btn-secondary"
                          style={{ padding: "6px 12px", fontSize: "13px" }}
                        >
                          {isEn ? "Change email" : "Ubah email"}
                        </button>
                      ) : (
                        <form onSubmit={handleEmailSubmit} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <input
                            type="email"
                            required
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            className="control"
                            style={{ flex: 1, minWidth: "220px" }}
                            placeholder={isEn ? "Enter new email" : "Masukkan email baru"}
                          />
                          <button type="submit" disabled={saving} className="btn btn-primary">
                            {isEn ? "Save" : "Simpan"}
                          </button>
                          <button type="button" onClick={() => setEmailFormOpen(false)} className="btn btn-secondary">
                            {isEn ? "Cancel" : "Batal"}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid var(--line)",
                      marginTop: "18px",
                      paddingTop: "18px",
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "2px" }}>
                      {isEn ? "Password" : "Kata sandi"}
                    </div>
                    <p className="muted" style={{ marginBottom: "10px" }}>
                      {isEn
                        ? "Use a combination of letters and numbers, at least 8 characters."
                        : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."}
                    </p>
                    {!passFormOpen ? (
                      <button
                        type="button"
                        onClick={() => setPassFormOpen(true)}
                        className="btn btn-secondary"
                        style={{ padding: "6px 12px", fontSize: "13px" }}
                      >
                        {isEn ? "Change password" : "Ubah kata sandi"}
                      </button>
                    ) : (
                      <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <input
                            type="password"
                            required
                            value={newPass}
                            onChange={(e) => setNewPass(e.target.value)}
                            className="control"
                            style={{ flex: 1, minWidth: "220px" }}
                            placeholder={isEn ? "New password" : "Kata sandi baru"}
                          />
                          <button type="submit" disabled={saving} className="btn btn-primary">
                            {isEn ? "Save" : "Simpan"}
                          </button>
                          <button type="button" onClick={() => setPassFormOpen(false)} className="btn btn-secondary">
                            {isEn ? "Cancel" : "Batal"}
                          </button>
                        </div>
                        {passError && <div className="visit-meta" style={{ color: "var(--danger)" }}>{passError}</div>}
                      </form>
                    )}
                  </div>
                </div>

                <div className="panel">
                  <h2 className="title-md" style={{ marginBottom: "12px" }}>
                    {isEn ? "Session" : "Sesi"}
                  </h2>
                  <div className="visit-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "14px" }}>
                        {isEn ? "Sign out of account" : "Keluar dari akun"}
                      </div>
                      <div className="visit-meta">
                        {isEn
                          ? "You will need to sign in again to open health records."
                          : "Anda perlu masuk kembali untuk membuka catatan kesehatan."}
                      </div>
                    </div>
                    <button type="button" onClick={onLogout} className="btn btn-secondary">
                      {isEn ? "Sign out" : "Keluar"}
                    </button>
                  </div>
                </div>

                <div
                  className="panel"
                  style={{ borderColor: "var(--danger-line)", background: "var(--danger-soft)" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                    <div>
                      <h2 className="title-md" style={{ color: "var(--danger)", marginBottom: "4px" }}>
                        {isEn ? "Delete account" : "Hapus akun"}
                      </h2>
                      <p className="muted" style={{ color: "var(--danger)" }}>
                        {isEn
                          ? "All records, documents, medications, and allergies will be permanently deleted. This action cannot be undone."
                          : "Semua catatan, dokumen, obat, dan alergi akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."}
                      </p>
                    </div>
                    <button type="button" onClick={onDeleteAccount} className="btn btn-danger">
                      {isEn ? "Delete account" : "Hapus akun"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {section === "accessibility" && (
              <div className="panel">
                <h2 className="title-md" style={{ marginBottom: "14px" }}>
                  {isEn ? "Accessibility" : "Aksesibilitas"}
                </h2>

                <div className="field">
                  <label>{isEn ? "Theme" : "Tema"}</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => onChangeTheme("light")}
                      className={theme === "light" ? "btn btn-primary" : "btn btn-secondary"}
                    >
                      {isEn ? "Light" : "Terang"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeTheme("dark")}
                      className={theme === "dark" ? "btn btn-primary" : "btn btn-secondary"}
                    >
                      {isEn ? "Dark" : "Gelap"}
                    </button>
                  </div>
                </div>

                <div className="field" style={{ marginBottom: 0 }}>
                  <label>{isEn ? "Language" : "Bahasa"}</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => onChangeLang("id")}
                      className={lang === "id" ? "btn btn-primary" : "btn btn-secondary"}
                    >
                      Indonesia
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLang("en")}
                      className={lang === "en" ? "btn btn-primary" : "btn btn-secondary"}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}