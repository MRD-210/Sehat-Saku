"use client";

import { useEffect, useState } from "react";

export default function SmartAlert({ error, isEn: isEnProp }) {
  const [isEnState, setIsEnState] = useState(
    typeof window !== "undefined" ? localStorage.getItem("ss-lang") === "en" : false
  );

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

  if (!error) return null;

  const isEn = typeof isEnProp === "boolean" ? isEnProp : isEnState;
  const isObj = typeof error === "object";
  const message = isObj ? error.message : error;
  const solution = isObj ? error.solution : null;
  const isSystemError = isObj ? Boolean(error.isSystemError) : false;

  const mailHref = isEn
    ? "mailto:cs@sehatsaku.id?subject=Sehat%20Saku%20System%20Issue%20Report"
    : "mailto:cs@sehatsaku.id?subject=Laporan%20Kendala%20Sistem%20Sehat%20Saku";

  return (
    <div className="alert alert-error" role="alert">
      <div style={{ fontWeight: 600 }}>{message}</div>
      {solution && (
        <div style={{ marginTop: "4px" }}>
          {isEn ? "Solution:" : "Solusi:"} {solution}
        </div>
      )}
      {isSystemError && (
        <div className="alert-actions">
          <a
            href={mailHref}
            className="btn btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px" }}
          >
            {isEn ? "Contact Support" : "Contact CS"}
          </a>
        </div>
      )}
    </div>
  );
}