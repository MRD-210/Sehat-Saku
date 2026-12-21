"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../../lib/supabase";
import {
  listRecordsByType,
  createRecordByType,
  deleteRecordByType,
} from "../../../services/records-service";
import ConfirmModal from "../../../components/ConfirmModal";
import SmartAlert from "../../../components/SmartAlert";

export default function RecordsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("medications");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [infoMsg, setInfoMsg] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [takenMap, setTakenMap] = useState({});

  const [medName, setMedName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [medStatus, setMedStatus] = useState("unknown");

  const [allergenName, setAllergenName] = useState("");
  const [reaction, setReaction] = useState("");
  const [severity, setSeverity] = useState("unknown");

  const [conditionName, setConditionName] = useState("");
  const [condStatus, setCondStatus] = useState("unknown");

  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("ss-med-taken");
      if (raw) setTakenMap(JSON.parse(raw));
    } catch {
      // abaikan jika storage tidak tersedia
    }
  }, []);

  function toggleTaken(id) {
    setTakenMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem("ss-med-taken", JSON.stringify(next));
      return next;
    });
  }

  async function loadTabItems(tab, uid) {
    setErrorInfo(null);
    const { data, error } = await listRecordsByType(tab, uid);
    if (error) {
      setErrorInfo({
        message: "Gagal memuat catatan.",
        solution: "Muat ulang halaman atau hubungi CS jika masalah berlanjut.",
        isSystemError: true,
      });
      return;
    }
    setItems(data || []);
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
      await loadTabItems(activeTab, data.user.id);
      if (active) setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, [activeTab, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user) return;

    setErrorInfo(null);
    setInfoMsg("");
    setSaving(true);

    let payload = null;
    if (activeTab === "medications") {
      payload = {
        medication_name: medName.trim(),
        dosage: dosage.trim() || null,
        frequency: frequency.trim() || null,
        status: medStatus,
        notes: notes.trim() || null,
      };
    } else if (activeTab === "allergies") {
      payload = {
        allergen_name: allergenName.trim(),
        reaction: reaction.trim() || null,
        severity,
        notes: notes.trim() || null,
      };
    } else {
      payload = {
        condition_name: conditionName.trim(),
        status: condStatus,
        notes: notes.trim() || null,
      };
    }

    const { error } = await createRecordByType(activeTab, user.id, payload);
    setSaving(false);

    if (error) {
      setErrorInfo({
        message: "Catatan belum berhasil disimpan.",
        solution: "Periksa kembali isian form lalu coba lagi.",
        isSystemError: true,
      });
      return;
    }

    setMedName("");
    setDosage("");
    setFrequency("");
    setAllergenName("");
    setReaction("");
    setConditionName("");
    setNotes("");
    setInfoMsg("Catatan tersimpan.");
    await loadTabItems(activeTab, user.id);
  }

  async function confirmDelete() {
    if (!deleteTarget || !user) return;
    setBusyDelete(true);
    const { error } = await deleteRecordByType(activeTab, user.id, deleteTarget.id);
    setBusyDelete(false);
    setDeleteTarget(null);

    if (error) {
      setErrorInfo({
        message: "Catatan belum berhasil dihapus.",
        solution: "Coba muat ulang halaman atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }
    setInfoMsg("Catatan dihapus.");
    await loadTabItems(activeTab, user.id);
  }

  function renderItemTitle(item) {
    if (activeTab === "medications") return item.medication_name;
    if (activeTab === "allergies") return item.allergen_name;
    return item.condition_name;
  }

  function renderItemMeta(item) {
    if (activeTab === "medications") {
      const parts = [item.dosage, item.frequency].filter(Boolean);
      return parts.length ? parts.join(" • ") : "Catatan obat pribadi";
    }
    if (activeTab === "allergies") {
      return item.reaction ? `Reaksi tercatat: ${item.reaction}` : "Catatan alergi pribadi";
    }
    return item.diagnosed_date ? `Tanggal tercatat: ${item.diagnosed_date}` : "Catatan kondisi pribadi";
  }

  function renderItemBadge(item) {
    if (activeTab === "medications") return item.status;
    if (activeTab === "allergies") return item.severity;
    return item.status;
  }

  if (loading) {
    return (
      <div className="panel">
        <p className="muted">Memuat catatan...</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div className="panel">
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="title-lg">Obat, Alergi, & Kondisi</h1>
            <p className="muted">Catatan yang Anda masukkan sendiri untuk referensi pribadi.</p>
          </div>
          <Link href="/dashboard" className="btn btn-secondary">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>

      <div className="tab-bar">
        <button
          type="button"
          onClick={() => setActiveTab("medications")}
          className={activeTab === "medications" ? "btn btn-primary" : "btn btn-secondary"}
        >
          Riwayat Obat
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("allergies")}
          className={activeTab === "allergies" ? "btn btn-primary" : "btn btn-secondary"}
        >
          Alergi
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("conditions")}
          className={activeTab === "conditions" ? "btn btn-primary" : "btn btn-secondary"}
        >
          Kondisi Kesehatan
        </button>
      </div>

      <SmartAlert error={errorInfo} />
      {infoMsg && <div className="alert alert-info">{infoMsg}</div>}

      <div className="panel">
        <h2 className="title-md">Tambah Catatan</h2>
        <form onSubmit={handleSubmit}>
          {activeTab === "medications" && (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="medName">Nama obat</label>
                <input
                  id="medName"
                  type="text"
                  required
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="medStatus">Status pencatatan</label>
                <select
                  id="medStatus"
                  value={medStatus}
                  onChange={(e) => setMedStatus(e.target.value)}
                  className="control"
                >
                  <option value="taking">Sedang digunakan</option>
                  <option value="stopped">Dihentikan</option>
                  <option value="unknown">Tidak diketahui</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="dosage">Dosis (opsional)</label>
                <input
                  id="dosage"
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="frequency">Frekuensi (opsional)</label>
                <input
                  id="frequency"
                  type="text"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="control"
                />
              </div>
            </div>
          )}

          {activeTab === "allergies" && (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="allergenName">Alergen</label>
                <input
                  id="allergenName"
                  type="text"
                  required
                  value={allergenName}
                  onChange={(e) => setAllergenName(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="severity">Tingkat tercatat</label>
                <select
                  id="severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="control"
                >
                  <option value="mild">Ringan</option>
                  <option value="moderate">Sedang</option>
                  <option value="severe">Berat</option>
                  <option value="unknown">Tidak diketahui</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="reaction">Reaksi yang pernah dicatat (opsional)</label>
                <input
                  id="reaction"
                  type="text"
                  value={reaction}
                  onChange={(e) => setReaction(e.target.value)}
                  className="control"
                />
              </div>
            </div>
          )}

          {activeTab === "conditions" && (
            <div className="grid-2">
              <div className="field">
                <label htmlFor="conditionName">Kondisi yang dicatat</label>
                <input
                  id="conditionName"
                  type="text"
                  required
                  value={conditionName}
                  onChange={(e) => setConditionName(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="condStatus">Status catatan</label>
                <select
                  id="condStatus"
                  value={condStatus}
                  onChange={(e) => setCondStatus(e.target.value)}
                  className="control"
                >
                  <option value="active">Aktif</option>
                  <option value="resolved">Selesai / teratasi</option>
                  <option value="unknown">Tidak diketahui</option>
                </select>
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="recNotes">Catatan tambahan (opsional)</label>
            <textarea
              id="recNotes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="control"
            />
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Menyimpan..." : "Simpan catatan"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2 className="title-md">Daftar Tersimpan</h2>
        {items.length === 0 ? (
          <div className="empty-box">Belum ada catatan pada bagian ini.</div>
        ) : (
          <div className="visit-list">
            {items.map((item) => (
              <div key={item.id} className="visit-row">
                <div>
                  <div className="visit-meta">{renderItemMeta(item)}</div>
                  <div className="visit-title">{renderItemTitle(item)}</div>
                  {item.notes && (
                    <div className="muted" style={{ marginTop: "4px" }}>
                      {item.notes}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span className="badge">{renderItemBadge(item)}</span>
                  {activeTab === "medications" && (
                    <button
                      type="button"
                      onClick={() => toggleTaken(item.id)}
                      className={takenMap[item.id] ? "btn btn-primary" : "btn btn-secondary"}
                      style={{ padding: "6px 12px", fontSize: "13px" }}
                    >
                      {takenMap[item.id] ? "Sudah diminum" : "Belum diminum"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="btn btn-danger"
                    style={{ padding: "6px 12px", fontSize: "13px" }}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus catatan ini?"
        message="Catatan yang dihapus tidak dapat dikembalikan."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        busy={busyDelete}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}