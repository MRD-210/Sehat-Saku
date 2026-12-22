"use client";

import { useEffect } from "react";

export default function ToastPopup({ toast, onClose, duration = 3500 }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, onClose, duration]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={isError ? "toast-card toast-error" : "toast-card toast-info"}>
        <span>{toast.message}</span>
      </div>
    </div>
  );
}