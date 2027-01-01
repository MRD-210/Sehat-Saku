"use client";

import { useState, useEffect } from "react";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
  requirePassword = false,
  errorText = "",
  isEn: isEnProp,
}) {
  const [password, setPassword] = useState("");
  const [isEnState, setIsEnState] = useState(
    typeof window !== "undefined" ? localStorage.getItem("ss-lang") === "en" : false
  );

  useEffect(() => {
    if (open) {
      setPassword("");
    }
  }, [open]);

  useEffect(() => {
    if (typeof isEnProp === "boolean") return;
    const syncLang = (e) => {
      const next = e?.detail || localStorage.getItem("ss-lang") || "id";
      setIsEnState(next === "en");
    };
    window.addEventListener("ss-lang-change", syncLang);
    window.addEventListener("storage", syncLang);
    return () => {
      window.removeEventListener("ss-lang-change", syncLang);
      window.removeEventListener("storage", syncLang);
    };
  }, [isEnProp]);

  if (!open) return null;

  const isEn = typeof isEnProp === "boolean" ? isEnProp : isEnState;
  const resolvedConfirmLabel = confirmLabel || (isEn ? "Delete" : "Hapus");
  const resolvedCancelLabel = cancelLabel || (isEn ? "Cancel" : "Batal");

  function handleConfirm() {
    if (busy) return;

    if (requirePassword) {
      const cleanPassword = password;
      if (!cleanPassword.trim()) return;
      onConfirm(cleanPassword);
      return;
    }

    onConfirm();
  }

  function handleCancel() {
    setPassword("");
    onCancel?.();
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="modal-card">
        <h2
          id="confirm-modal-title"
          className="title-md"
          style={{ marginBottom: "8px" }}
        >
          {title}
        </h2>

        <p className="muted">{message}</p>

        {requirePassword && (
          <div className="field" style={{ marginTop: "16px" }}>
            <label htmlFor="delete-account-password">
              {isEn ? "Account password" : "Password akun"}
            </label>

            <input
              id="delete-account-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isEn ? "Enter account password" : "Masukkan password akun"}
              autoComplete="current-password"
              disabled={busy}
              autoFocus
              className="control"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleConfirm();
                }
              }}
            />
          </div>
        )}

        {errorText && (
          <div
            role="alert"
            style={{
              marginTop: "12px",
              padding: "10px",
              borderRadius: "8px",
              backgroundColor: "rgba(220, 38, 38, 0.12)",
              color: "#dc2626",
              fontSize: "13px",
            }}
          >
            {errorText}
          </div>
        )}

        <div className="modal-actions">
          <button
            type="button"
            disabled={busy}
            onClick={handleCancel}
            className="btn btn-secondary"
          >
            {resolvedCancelLabel}
          </button>

          <button
            type="button"
            disabled={busy || (requirePassword && !password.trim())}
            onClick={handleConfirm}
            className={danger ? "btn btn-danger" : "btn btn-primary"}
          >
            {busy ? (isEn ? "Processing..." : "Memproses...") : resolvedConfirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}