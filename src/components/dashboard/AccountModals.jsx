"use client";

function OutlineUserIcon({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}

export default function AccountModals({
  isEn,
  modalBackdropStyle,
  popupSurface,
  popupBorder,
  popupHover,
  emailModalOpen,
  onCloseEmailModal,
  emailInputValue,
  onChangeEmailInput,
  onSubmitEmailModal,
  passwordModalOpen,
  onClosePasswordModal,
  newPassword,
  onChangeNewPassword,
  confirmPassword,
  onChangeConfirmPassword,
  onSubmitPasswordModal,
  passwordPopupOpen,
  onClosePasswordPopup,
  pendingSecurityAction,
  passwordPopupError,
  confirmPasswordInput,
  onChangeConfirmPasswordInput,
  onConfirmPasswordPopupSubmit,
  savingAccount,
  nicknamePopupOpen,
  onCloseNicknamePopup,
  nicknameInput,
  onChangeNicknameInput,
  onSaveNicknamePopup,
  viewProfileOpen,
  onCloseViewProfile,
  avatarUrl,
  callName,
  profileName,
  userEmail,
  nickname,
  phoneNumber,
  onAvatarUpload,
  onRemoveAvatar,
  onEditInSettings,
}) {
  return (
    <>
      {/* Popup Ubah Email */}
      {emailModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changeEmailModalTitle"
          data-custom-blurred="1"
          onClick={onCloseEmailModal}
          style={{ ...modalBackdropStyle, zIndex: 135 }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "420px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="changeEmailModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Change Email" : "Ubah Email"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={onCloseEmailModal}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {isEn
                ? "Enter your new email address. We will ask for your current password before sending verification."
                : "Masukkan alamat email baru. Kami akan meminta kata sandi saat ini sebelum mengirim verifikasi."}
            </p>

            <form onSubmit={onSubmitEmailModal}>
              <div className="field">
                <label htmlFor="modalNewEmail">Email</label>
                <input
                  id="modalNewEmail"
                  type="email"
                  required
                  autoFocus
                  value={emailInputValue}
                  onChange={(e) => onChangeEmailInput(e.target.value)}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" onClick={onCloseEmailModal} className="btn btn-secondary">
                  {isEn ? "Cancel" : "Batal"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Continue" : "Lanjutkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Ubah Kata Sandi */}
      {passwordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changePasswordModalTitle"
          data-custom-blurred="1"
          onClick={onClosePasswordModal}
          style={{ ...modalBackdropStyle, zIndex: 135 }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "420px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="changePasswordModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Change Password" : "Ubah Kata Sandi"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={onClosePasswordModal}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {isEn
                ? "Use a combination of letters and numbers, at least 8 characters."
                : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."}
            </p>

            <form onSubmit={onSubmitPasswordModal}>
              <div className="field">
                <label htmlFor="modalNewPassword">
                  {isEn ? "New Password" : "Kata Sandi Baru"}
                </label>
                <input
                  id="modalNewPassword"
                  type="password"
                  required
                  autoFocus
                  value={newPassword}
                  onChange={(e) => onChangeNewPassword(e.target.value)}
                  placeholder={isEn ? "At least 8 characters" : "Minimal 8 karakter"}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="modalConfirmPassword">
                  {isEn ? "Confirm New Password" : "Konfirmasi Kata Sandi Baru"}
                </label>
                <input
                  id="modalConfirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => onChangeConfirmPassword(e.target.value)}
                  placeholder={isEn ? "Repeat new password" : "Ulangi kata sandi baru"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="button" onClick={onClosePasswordModal} className="btn btn-secondary">
                  {isEn ? "Cancel" : "Batal"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Continue" : "Lanjutkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Confirm Password saat mengganti email / kata sandi */}
      {passwordPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmPasswordModalTitle"
          data-custom-blurred="1"
          onClick={onClosePasswordPopup}
          style={{ ...modalBackdropStyle, zIndex: 140 }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "400px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="confirmPasswordModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Confirm Password" : "Konfirmasi Kata Sandi"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={onClosePasswordPopup}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {pendingSecurityAction?.type === "email"
                ? isEn
                  ? "Enter your current password before sending verification to your new email."
                  : "Masukkan kata sandi saat ini sebelum mengirim verifikasi ke email baru."
                : isEn
                ? "Enter your current password to save your new password."
                : "Masukkan kata sandi saat ini untuk menyimpan kata sandi baru."}
            </p>

            {passwordPopupError && (
              <div
                style={{
                  marginBottom: "10px",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(220, 38, 38, 0.14)",
                  color: "#dc2626",
                  fontSize: "12px",
                }}
              >
                {passwordPopupError}
              </div>
            )}

            <form onSubmit={onConfirmPasswordPopupSubmit}>
              <div className="field">
                <input
                  type="password"
                  required
                  autoFocus
                  value={confirmPasswordInput}
                  onChange={(e) => onChangeConfirmPasswordInput(e.target.value)}
                  placeholder={isEn ? "Current password" : "Kata sandi saat ini"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="submit" disabled={savingAccount} className="btn btn-primary">
                  {savingAccount
                    ? isEn
                      ? "Saving..."
                      : "Menyimpan..."
                    : isEn
                    ? "Verify & Save"
                    : "Verifikasi & Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup menanyakan panggilan setelah daftar akun */}
      {nicknamePopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nicknameModalTitle"
          data-custom-blurred="1"
          onClick={onCloseNicknamePopup}
          style={{ ...modalBackdropStyle, zIndex: 120 }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "400px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <h2 id="nicknameModalTitle" className="title-md" style={{ marginBottom: "6px" }}>
              {isEn ? "What would you like to be called?" : "Ingin dipanggil apa?"}
            </h2>
            <p className="muted" style={{ marginBottom: "14px" }}>
              {isEn
                ? "Used to greet you on your home screen."
                : "Dipakai untuk menyapa Anda di beranda."}
            </p>
            <form onSubmit={onSaveNicknamePopup}>
              <div className="field">
                <input
                  type="text"
                  required
                  autoFocus
                  value={nicknameInput}
                  onChange={(e) => onChangeNicknameInput(e.target.value)}
                  placeholder={isEn ? "Enter nickname" : "Masukkan nama panggilan"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button type="button" onClick={onCloseNicknamePopup} className="btn btn-secondary">
                  {isEn ? "Later" : "Nanti"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal View Profile */}
      {viewProfileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="viewProfileTitle"
          data-custom-blurred="1"
          onClick={onCloseViewProfile}
          style={{ ...modalBackdropStyle, zIndex: 130 }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "460px",
              margin: 0,
              borderRadius: "18px",
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "14px",
                paddingBottom: "12px",
                borderBottom: `1px solid ${popupBorder}`,
              }}
            >
              <h2 id="viewProfileTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "View Profile" : "Lihat Profil"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={onCloseViewProfile}
                className="btn btn-secondary"
                style={{ padding: "5px 10px", fontSize: "12px" }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "12px",
                borderRadius: "12px",
                backgroundColor: popupHover,
                marginBottom: "14px",
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={callName}
                  style={{
                    width: "58px",
                    height: "58px",
                    borderRadius: "9999px",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    width: "58px",
                    height: "58px",
                    borderRadius: "9999px",
                    backgroundColor: popupSurface,
                    border: `1px solid ${popupBorder}`,
                    color: "var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <OutlineUserIcon size={24} />
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: "15px" }}>{profileName || "-"}</div>
                <div className="visit-meta">{userEmail || "-"}</div>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                  <label
                    className="btn btn-secondary"
                    style={{ padding: "4px 10px", fontSize: "12px", cursor: "pointer" }}
                  >
                    <span>{isEn ? "Change photo" : "Ubah foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={onAvatarUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={onRemoveAvatar}
                      className="btn btn-secondary"
                      style={{ padding: "4px 10px", fontSize: "12px" }}
                    >
                      {isEn ? "Remove" : "Hapus"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid-2" style={{ marginBottom: "14px" }}>
              <div className="stat-card">
                <div className="stat-label">{isEn ? "Nickname" : "Nama Panggilan"}</div>
                <div style={{ fontWeight: 600, marginTop: "4px" }}>{nickname || "-"}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">{isEn ? "Phone Number" : "No. Telepon"}</div>
                <div style={{ fontWeight: 600, marginTop: "4px" }}>{phoneNumber || "-"}</div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button type="button" onClick={onEditInSettings} className="btn btn-primary">
                {isEn ? "Edit in Settings" : "Ubah di Pengaturan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}