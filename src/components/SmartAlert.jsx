"use client";

export default function SmartAlert({ error }) {
  if (!error) return null;

  const isObj = typeof error === "object";
  const message = isObj ? error.message : error;
  const solution = isObj ? error.solution : null;
  const isSystemError = isObj ? Boolean(error.isSystemError) : false;

  return (
    <div className="alert alert-error" role="alert">
      <div style={{ fontWeight: 600 }}>{message}</div>
      {solution && <div style={{ marginTop: "4px" }}>Solusi: {solution}</div>}
      {isSystemError && (
        <div className="alert-actions">
          <a
            href="mailto:cs@sehatsaku.id?subject=Laporan%20Kendala%20Sistem%20Sehat%20Saku"
            className="btn btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px" }}
          >
            Contact CS
          </a>
        </div>
      )}
    </div>
  );
}