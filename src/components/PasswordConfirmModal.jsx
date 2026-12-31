"use client";

import { useState, useEffect } from "react";
import PasswordInput from "./PasswordInput";

export default function PasswordConfirmModal({
  open,
  title,
  message,
  passwordLabel = "Kata sandi",
  passwordPlaceholder = "Masukkan kata sandi Anda",
  confirmLabel = "Konfirmasi Hapus",
  cancelLabel = "Batal",
  busy = false,
  errorText = "",
  onConfirm,
  onCancel,
}) {
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (open) setPassword("");
  }, [open]);

  if (!open) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm(password);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2 className="title-md" style={{ marginBottom: "8px" }}>{title}</h2>
        <p className="muted" style={{ marginBottom: "14px" }}>{message}</p>

        {errorText && <div className="alert alert-error">{errorText}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="confirmAccountPassword">{passwordLabel}</label>
            <PasswordInput
              id="confirmAccountPassword"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="control"
              placeholder={passwordPlaceholder}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="btn btn-secondary"
            >
              {cancelLabel}
            </button>
            <button
              type="submit"
              disabled={busy || !password}
              className="btn btn-danger"
            >
              {busy ? "Memverifikasi..." : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}