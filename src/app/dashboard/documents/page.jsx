"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../../lib/supabase";
import {
  listDocuments,
  uploadPrivateDocument,
  createDocumentSignedUrl,
  deletePrivateDocument,
  validateDocumentFile,
} from "../../../services/documents-service";
import ConfirmModal from "../../../components/ConfirmModal";
import SmartAlert from "../../../components/SmartAlert";

export default function DocumentsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [errorInfo, setErrorInfo] = useState(null);
  const [infoMsg, setInfoMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);

  async function refreshDocs(uid) {
    const { data, error } = await listDocuments(uid);
    if (error) {
      setErrorInfo({
        message: "Gagal memuat daftar dokumen.",
        solution: "Muat ulang halaman atau hubungi CS jika masalah berlanjut.",
        isSystemError: true,
      });
      return;
    }
    setDocs(data || []);
  }

  useEffect(() => {
    let active = true;
    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        setErrorInfo({
          message: "Konfigurasi sistem belum siap.",
          solution: "Hubungi CS untuk bantuan konfigurasi.",
          isSystemError: true,
        });
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (!data?.user) {
        router.push("/login");
        return;
      }
      setUser(data.user);
      await refreshDocs(data.user.id);
      if (active) setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, [router]);

  function handleFileChange(e) {
    setErrorInfo(null);
    setInfoMsg("");
    const picked = e.target.files?.[0] || null;
    if (!picked) {
      setFile(null);
      return;
    }
    const err = validateDocumentFile(picked);
    if (err) {
      setErrorInfo({
        message: err,
        solution: "Pilih berkas PDF, JPG/JPEG, atau PNG dengan ukuran maksimal 10 MB.",
        isSystemError: false,
      });
      setFile(null);
      e.target.value = "";
      return;
    }
    setFile(picked);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!user) return;

    setErrorInfo(null);
    setInfoMsg("");
    setUploading(true);

    const { error } = await uploadPrivateDocument({
      userId: user.id,
      title,
      file,
    });

    setUploading(false);

    if (error) {
      setErrorInfo({
        message: error.message,
        solution:
          "Pastikan bucket privat medical-documents dan aturan aksesnya sudah aktif, atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }

    setTitle("");
    setFile(null);
    const inputEl = document.getElementById("docFile");
    if (inputEl) inputEl.value = "";
    setInfoMsg("Dokumen berhasil disimpan ke penyimpanan privat.");
    await refreshDocs(user.id);
  }

  async function handleOpenDocument(storagePath) {
    setErrorInfo(null);
    const { signedUrl, error } = await createDocumentSignedUrl(storagePath, 60);
    if (error || !signedUrl) {
      setErrorInfo({
        message: error?.message || "Tidak dapat membuka dokumen.",
        solution: "Coba kembali beberapa saat lagi atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }
    window.open(signedUrl, "_blank", "noopener,noreferrer");
  }

  async function confirmDeleteDoc() {
    if (!deleteTarget || !user) return;
    setBusyId(deleteTarget.id);

    const { error } = await deletePrivateDocument({
      userId: user.id,
      docId: deleteTarget.id,
      storagePath: deleteTarget.storage_path,
    });

    setBusyId("");
    setDeleteTarget(null);

    if (error) {
      setErrorInfo({
        message: error.message,
        solution: "Coba kembali atau hubungi CS bila berkas tidak terhapus.",
        isSystemError: true,
      });
      return;
    }

    setInfoMsg("Dokumen telah dihapus.");
    await refreshDocs(user.id);
  }

  if (loading) {
    return (
      <div className="panel">
        <p className="muted">Memuat dokumen privat...</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="title-lg">Dokumen Medis Privat</h1>
            <p className="muted">
              Hanya Anda yang dapat mengakses berkas ini (PDF, JPG, atau PNG, maks. 10 MB).
            </p>
          </div>
          <Link href="/dashboard" className="btn btn-secondary">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>

      <SmartAlert error={errorInfo} />
      {infoMsg && <div className="alert alert-info">{infoMsg}</div>}

      <div className="panel">
        <h2 className="title-md">Unggah Dokumen Baru</h2>
        <form onSubmit={handleUpload}>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="docTitle">Judul dokumen</label>
              <input
                id="docTitle"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="control"
              />
            </div>

            <div className="field">
              <label htmlFor="docFile">Pilih berkas (PDF, JPG, PNG — maks. 10 MB)</label>
              <input
                id="docFile"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                required
                onChange={handleFileChange}
                className="control"
              />
            </div>
          </div>

          <button type="submit" disabled={uploading || !file} className="btn btn-primary">
            {uploading ? "Mengunggah..." : "Unggah dokumen"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2 className="title-md">Daftar Dokumen Tersimpan</h2>

        {docs.length === 0 ? (
          <div className="empty-box">Belum ada dokumen yang diunggah.</div>
        ) : (
          <div className="visit-list">
            {docs.map((item) => (
              <div key={item.id} className="visit-row">
                <div>
                  <div className="visit-meta">
                    {item.original_filename} •{" "}
                    {Math.max(1, Math.round(item.file_size_bytes / 1024))} KB
                  </div>
                  <div className="visit-title">{item.title}</div>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => handleOpenDocument(item.storage_path)}
                    className="btn btn-secondary"
                    style={{ padding: "6px 12px", fontSize: "13px" }}
                  >
                    Buka
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => setDeleteTarget(item)}
                    className="btn btn-danger"
                    style={{ padding: "6px 12px", fontSize: "13px" }}
                  >
                    {busyId === item.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus dokumen ini?"
        message={`Dokumen "${deleteTarget?.title || ""}" akan dihapus secara permanen.`}
        confirmLabel="Hapus"
        cancelLabel="Batal"
        busy={Boolean(busyId)}
        onConfirm={confirmDeleteDoc}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}