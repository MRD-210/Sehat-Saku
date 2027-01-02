"use client";

import { useState } from "react";
import { formatEmergencyBirthSummary } from "../../services/profile-service";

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

function EyeToggleIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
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
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PasswordFieldWithToggle({
  id,
  required,
  autoFocus,
  value,
  onChange,
  placeholder,
  isEn,
}) {
  const [visible, setVisible] = useState(false);
  const label = visible
    ? isEn
      ? "Hide password"
      : "Sembunyikan kata sandi"
    : isEn
    ? "Show password"
    : "Tampilkan kata sandi";

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <input
        id={id}
        type={visible ? "text" : "password"}
        required={required}
        autoFocus={autoFocus}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="control"
        style={{ paddingRight: "42px" }}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={label}
        title={label}
        style={{
          position: "absolute",
          right: "6px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "32px",
          height: "32px",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
          borderRadius: "6px",
          background: "transparent",
          color: "var(--muted)",
          cursor: "pointer",
        }}
      >
        <EyeToggleIcon visible={visible} />
      </button>
    </div>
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
  onOpenEmailModal,
  emailInputValue,
  onChangeEmailInput,
  onSubmitEmailModal,
  passwordModalOpen,
  onClosePasswordModal,
  onOpenPasswordModal,
  newPassword,
  onChangeNewPassword,
  confirmPassword,
  onChangeConfirmPassword,
  onSubmitPasswordModal,
  passwordPopupOpen,
  onClosePasswordPopup,
  onBackFromPasswordPopup,
  onOpenForgotPassword,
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
  dateOfBirth = "",
  birthDate = "",
  onChangeDateOfBirth,
  onChangeBirthDate,
  onSaveDateOfBirth,
  onSaveBirthDate,
  uploadingAvatar = false,
  avatarError = "",
  onAvatarUpload,
  onRemoveAvatar,
  onEditInSettings,
}) {
  const effectiveBirthDate = dateOfBirth || birthDate || "";
  const handleBirthDateChange = onChangeDateOfBirth || onChangeBirthDate;
  const handleBirthDateSave = onSaveDateOfBirth || onSaveBirthDate;
  const birthSummary = formatEmergencyBirthSummary(effectiveBirthDate, isEn);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    onAvatarUpload?.(e);
    e.target.value = "";
  }

  function handleBackToPreviousPopup() {
    if (typeof onBackFromPasswordPopup === "function") {
      onBackFromPasswordPopup();
      return;
    }

    const actionType = pendingSecurityAction?.type;
    onClosePasswordPopup?.();

    if (actionType === "email") {
      onOpenEmailModal?.();
    } else if (actionType === "password") {
      onOpenPasswordModal?.();
    }
  }

  return (
    <>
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
                ? "Enter your new email address. After confirming your password, we will send a one-click confirmation link (check spam)."
                : "Masukkan alamat email baru. Setelah konfirmasi kata sandi, kami akan mengirim tautan konfirmasi sekali klik (cek di spam)."}
            </p>

            <form onSubmit={onSubmitEmailModal}>
              <div className="field">
                <label htmlFor="modalNewEmail">{isEn ? "Email" : "Email"}</label>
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
                <PasswordFieldWithToggle
                  id="modalNewPassword"
                  required
                  autoFocus
                  value={newPassword}
                  onChange={(e) => onChangeNewPassword(e.target.value)}
                  placeholder={isEn ? "At least 8 characters" : "Minimal 8 karakter"}
                  isEn={isEn}
                />
              </div>
              <div className="field">
                <label htmlFor="modalConfirmPassword">
                  {isEn ? "Confirm New Password" : "Konfirmasi Kata Sandi Baru"}
                </label>
                <PasswordFieldWithToggle
                  id="modalConfirmPassword"
                  required
                  value={confirmPassword}
                  onChange={(e) => onChangeConfirmPassword(e.target.value)}
                  placeholder={isEn ? "Repeat new password" : "Ulangi kata sandi baru"}
                  isEn={isEn}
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

      {passwordPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmPasswordModalTitle"
          data-custom-blurred="1"
          onClick={handleBackToPreviousPopup}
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
                {isEn ? "Confirm Account Change" : "Konfirmasi Perubahan Akun"}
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
                  ? "Enter your current password to send a one-click confirmation link to your new email (check spam)."
                  : "Masukkan kata sandi saat ini untuk mengirim tautan konfirmasi sekali klik ke email baru (cek di spam)."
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
                <PasswordFieldWithToggle
                  autoFocus
                  value={confirmPasswordInput}
                  onChange={(e) => onChangeConfirmPasswordInput(e.target.value)}
                  placeholder={isEn ? "Current password" : "Kata sandi saat ini"}
                  isEn={isEn}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "14px",
                  gap: "8px",
                }}
              >
                {typeof onOpenForgotPassword === "function" ? (
                  <button
                    type="button"
                    onClick={onOpenForgotPassword}
                    style={{
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      color: "var(--accent)",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {isEn ? "Forgot password?" : "Lupa kata sandi?"}
                  </button>
                ) : (
                  <a
                    href="/forgot-password"
                    style={{
                      color: "var(--accent)",
                      fontSize: "12.5px",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    {isEn ? "Forgot password?" : "Lupa kata sandi?"}
                  </a>
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button
                  type="button"
                  disabled={savingAccount}
                  onClick={handleBackToPreviousPopup}
                  className="btn btn-secondary"
                >
                  {isEn ? "Back" : "Kembali"}
                </button>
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
                    style={{
                      padding: "4px 10px",
                      fontSize: "12px",
                      cursor: uploadingAvatar ? "not-allowed" : "pointer",
                      opacity: uploadingAvatar ? 0.65 : 1,
                    }}
                  >
                    <span>
                      {uploadingAvatar
                        ? isEn
                          ? "Uploading..."
                          : "Mengunggah..."
                        : isEn
                        ? "Change photo"
                        : "Ubah foto"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingAvatar}
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      disabled={uploadingAvatar}
                      onClick={onRemoveAvatar}
                      className="btn btn-secondary"
                      style={{ padding: "4px 10px", fontSize: "12px" }}
                    >
                      {isEn ? "Remove" : "Hapus"}
                    </button>
                  )}
                </div>
                {avatarError && (
                  <div style={{ color: "#dc2626", fontSize: "12px", marginTop: "6px" }}>
                    {avatarError}
                  </div>
                )}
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

            <div
              style={{
                padding: "12px",
                borderRadius: "12px",
                border: `1px solid ${popupBorder}`,
                backgroundColor: popupHover,
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px",
                  marginBottom: "8px",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: "13px" }}>
                  {isEn ? "Emergency Summary · Birth Date" : "Ringkasan Darurat · Tanggal Lahir"}
                </span>
                <span className="badge">
                  {birthSummary.formatted} · {birthSummary.ageText}
                </span>
              </div>

              {typeof handleBirthDateChange === "function" && (
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <input
                    type="date"
                    value={effectiveBirthDate}
                    onChange={(e) => handleBirthDateChange(e.target.value)}
                    className="control"
                    style={{ flex: "1 1 180px" }}
                  />
                  {typeof handleBirthDateSave === "function" && (
                    <button
                      type="button"
                      onClick={handleBirthDateSave}
                      disabled={savingAccount}
                      className="btn btn-secondary"
                      style={{ padding: "8px 12px", fontSize: "12px" }}
                    >
                      {savingAccount
                        ? isEn
                          ? "Saving..."
                          : "Menyimpan..."
                        : isEn
                        ? "Save Birth Date"
                        : "Simpan Tgl Lahir"}
                    </button>
                  )}
                </div>
              )}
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