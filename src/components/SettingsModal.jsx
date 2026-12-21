"use client";

import { useState, useEffect } from "react";

export default function SettingsModal({
  open,
  onClose,
  profileName,
  onSaveProfile,
  onLogout,
  onDeleteAccount,
  theme,
  onChangeTheme,
  lang,
  onChangeLang,
}) {
  const [tab, setTab] = useState("accessibility");
  const [nameInput, setNameInput] = useState(profileName || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNameInput(profileName || "");
  }, [profileName, open]);

  if (!open) return null;

  const isEn = lang === "en";

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await onSaveProfile(nameInput.trim());
    setSaving(false);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card" style={{ maxWidth: "500px" }}>
        <div className="panel-header" style={{ marginBottom: "14px" }}>
          <h2 className="title-md" style={{ margin: 0 }}>
            {isEn ? "Settings" : "Pengaturan"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ padding: "4px 10px" }}
          >
            {isEn ? "Close" : "Tutup"}
          </button>
        </div>

        <div className="tab-bar">
          <button
            type="button"
            onClick={() => setTab("accessibility")}
            className={tab === "accessibility" ? "btn btn-primary" : "btn btn-secondary"}
          >
            {isEn ? "Accessibility" : "Aksesibilitas"}
          </button>
          <button
            type="button"
            onClick={() => setTab("account")}
            className={tab === "account" ? "btn btn-primary" : "btn btn-secondary"}
          >
            {isEn ? "Account" : "Akun"}
          </button>
        </div>

        {tab === "accessibility" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="field" style={{ marginBottom: 0 }}>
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

        {tab === "account" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <form onSubmit={handleSave}>
              <div className="field">
                <label htmlFor="editProfileName">
                  {isEn ? "Full name" : "Nama lengkap"}
                </label>
                <input
                  id="editProfileName"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="control"
                />
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving
                  ? isEn ? "Saving..." : "Menyimpan..."
                  : isEn ? "Save profile" : "Simpan profil"}
              </button>
            </form>

            <div
              style={{
                borderTop: "1px solid var(--line)",
                paddingTop: "14px",
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <button type="button" onClick={onLogout} className="btn btn-secondary">
                {isEn ? "Log out" : "Keluar"}
              </button>
              <button type="button" onClick={onDeleteAccount} className="btn btn-danger">
                {isEn ? "Delete account" : "Hapus akun"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}