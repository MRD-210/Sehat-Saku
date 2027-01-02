"use client";

export default function SettingsPanel({
  isEn,
  settingsTab,
  onChangeTab,
  accountMessage,
  pendingVerificationEmail,
  editFullName,
  onChangeFullName,
  editNickname,
  onChangeNickname,
  editPhone,
  onChangePhone,
  editEmail,
  userEmail,
  savingAccount,
  hasAccountDataChanges,
  onSaveAccountData,
  onOpenEmailModal,
  onOpenPasswordModal,
  onOpenDeleteAccount,
  theme,
  onApplyTheme,
  lang,
  onChangeLang,
  popupHover,
  popupBorder,
}) {
  return (
    <div className="panel">
      <div
        role="tablist"
        aria-label={isEn ? "Settings tabs" : "Tab pengaturan"}
        style={{
          display: "flex",
          gap: "20px",
          borderBottom: "1px solid var(--border, #e2e8f0)",
          marginBottom: "20px",
        }}
      >
        {[
          { key: "account", label: isEn ? "Account" : "Akun" },
          { key: "accessibility", label: isEn ? "Accessibility" : "Aksesibilitas" },
        ].map((tab) => {
          const active = settingsTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tab.key)}
              style={{
                padding: "10px 2px",
                background: "transparent",
                border: "none",
                borderBottom: active ? "2px solid var(--ink)" : "2px solid transparent",
                color: active ? "var(--ink)" : "var(--muted, #64748b)",
                fontWeight: active ? 600 : 500,
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {settingsTab === "account" && (
        <>
          {accountMessage && (
            <div
              style={{
                marginBottom: "14px",
                padding: "10px 12px",
                borderRadius: "10px",
                backgroundColor: "rgba(220, 38, 38, 0.12)",
                color: "#dc2626",
                fontSize: "13px",
              }}
            >
              {accountMessage}
            </div>
          )}

          {pendingVerificationEmail && (
            <div
              style={{
                marginBottom: "14px",
                padding: "10px 12px",
                borderRadius: "10px",
                backgroundColor: popupHover,
                border: `1px solid ${popupBorder}`,
                fontSize: "13px",
              }}
            >
              {isEn
                ? `Pending verification sent to ${pendingVerificationEmail}. Please check your new email inbox (check spam).`
                : `Menunggu konfirmasi ke email baru (${pendingVerificationEmail}). Silakan cek kotak masuk email baru Anda (cek di spam).`}
            </div>
          )}

          <form onSubmit={onSaveAccountData}>
            <h2 className="title-md" style={{ marginBottom: "4px" }}>
              {isEn ? "Account data" : "Data akun"}
            </h2>
            <p className="muted" style={{ marginBottom: "16px" }}>
              {isEn
                ? "Your name and nickname appear on the home screen and application."
                : "Nama dan panggilan Anda ditampilkan di beranda dan di aplikasi."}
            </p>

            <div className="field">
              <label htmlFor="setFullName">
                {isEn ? "Full name (required)" : "Nama lengkap (wajib)"}
              </label>
              <input
                id="setFullName"
                type="text"
                required
                value={editFullName}
                onChange={(e) => onChangeFullName(e.target.value)}
                className="control"
              />
            </div>

            <div className="field">
              <label htmlFor="setNickname">
                {isEn ? "Nickname (optional)" : "Nama panggilan (opsional)"}
              </label>
              <input
                id="setNickname"
                type="text"
                value={editNickname}
                onChange={(e) => onChangeNickname(e.target.value)}
                placeholder={isEn ? "How should we greet you?" : "Bagaimana kami menyapa Anda?"}
                className="control"
              />
            </div>

            <div className="field">
              <label htmlFor="setPhone">
                {isEn ? "Phone number (optional)" : "Nomor telepon (opsional)"}
              </label>
              <input
                id="setPhone"
                type="text"
                value={editPhone}
                onChange={(e) => onChangePhone(e.target.value)}
                placeholder="0812-3456-7890"
                className="control"
              />
              <div className="visit-meta" style={{ marginTop: "6px" }}>
                {isEn ? "Only visible to you." : "Hanya dapat dilihat oleh Anda."}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-start" }}>
              <button
                type="submit"
                disabled={savingAccount || !hasAccountDataChanges}
                className="btn btn-primary"
                style={{
                  opacity: savingAccount || !hasAccountDataChanges ? 0.55 : 1,
                  cursor: savingAccount || !hasAccountDataChanges ? "not-allowed" : "pointer",
                }}
              >
                {savingAccount
                  ? isEn
                    ? "Saving..."
                    : "Menyimpan..."
                  : isEn
                  ? "Save Changes"
                  : "Simpan Perubahan"}
              </button>
            </div>
          </form>

          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid var(--border, #e2e8f0)",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px" }}>
                {isEn ? "Email" : "Email"}
              </div>
              <div className="muted" style={{ marginTop: "4px", marginBottom: "12px" }}>
                {editEmail || userEmail || "-"}
              </div>
              <button type="button" onClick={onOpenEmailModal} className="btn btn-secondary">
                {isEn ? "Change email" : "Ubah email"}
              </button>
            </div>

            <span className="badge" style={{ padding: "5px 10px", fontSize: "12px" }}>
              {pendingVerificationEmail
                ? isEn
                  ? "Pending verification"
                  : "Menunggu verifikasi"
                : isEn
                ? "✓ Verified"
                : "✓ Terverifikasi"}
            </span>
          </div>

          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid var(--border, #e2e8f0)",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "15px" }}>
              {isEn ? "Password" : "Kata sandi"}
            </div>
            <p className="muted" style={{ marginTop: "4px", marginBottom: "12px" }}>
              {isEn
                ? "Use a combination of letters and numbers, at least 8 characters."
                : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."}
            </p>
            <button type="button" onClick={onOpenPasswordModal} className="btn btn-secondary">
              {isEn ? "Change password" : "Ubah kata sandi"}
            </button>
          </div>

          <div
            style={{
              marginTop: "24px",
              paddingTop: "20px",
              borderTop: "1px solid var(--border, #e2e8f0)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: "14px" }}>
                {isEn ? "Delete Account" : "Hapus Akun"}
              </div>
              <div className="visit-meta">
                {isEn
                  ? "Permanently remove your account and all saved records."
                  : "Hapus akun dan seluruh catatan Anda secara permanen."}
              </div>
            </div>
            <button type="button" onClick={onOpenDeleteAccount} className="btn btn-danger">
              {isEn ? "Delete Account" : "Hapus Akun"}
            </button>
          </div>
        </>
      )}

      {settingsTab === "accessibility" && (
        <div className="grid-2">
          <div className="stat-card">
            <div className="stat-label" style={{ marginBottom: "8px" }}>
              {isEn ? "Theme" : "Tema"}
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[
                { key: "system", label: isEn ? "System" : "Sistem" },
                { key: "light", label: isEn ? "Light" : "Terang" },
                { key: "dark", label: isEn ? "Dark" : "Gelap" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => onApplyTheme(opt.key)}
                  className={theme === opt.key ? "btn btn-primary" : "btn btn-secondary"}
                  style={{ padding: "6px 12px", fontSize: "13px" }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label" style={{ marginBottom: "8px" }}>
              {isEn ? "Language" : "Bahasa"}
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => onChangeLang("id")}
                className={lang === "id" ? "btn btn-primary" : "btn btn-secondary"}
                style={{ padding: "6px 12px", fontSize: "13px" }}
              >
                Indonesia
              </button>
              <button
                type="button"
                onClick={() => onChangeLang("en")}
                className={lang === "en" ? "btn btn-primary" : "btn btn-secondary"}
                style={{ padding: "6px 12px", fontSize: "13px" }}
              >
                English
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}