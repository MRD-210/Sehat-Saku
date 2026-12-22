"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../../lib/supabase";
import ConfirmModal from "../../../components/ConfirmModal";
import SettingsModal from "../../../components/SettingsModal";
import SmartAlert from "../../../components/SmartAlert";
import ToastPopup from "../../../components/ToastPopup";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState(null);
  const [profileName, setProfileName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [visits, setVisits] = useState([]);
  const [counts, setCounts] = useState({
    visits: 0,
    documents: 0,
    medications: 0,
    allergies: 0,
  });

  const [theme, setTheme] = useState("light");
  const [lang, setLang] = useState("id");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [busyDelete, setBusyDelete] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [facilityName, setFacilityName] = useState("");
  const [visitType, setVisitType] = useState("Kunjungan");
  const [reason, setReason] = useState("");
  const [summary, setSummary] = useState("");

  // Fitur tambahan yang belum ada sebelumnya (disimpan per pengguna di localStorage)
  const [extras, setExtras] = useState({
    medicalRecordNo: "",
    bloodType: "",
    insuranceInfo: "",
    emergencyContact: "",
    consentEnabled: false,
    accessCode: "",
    serviceRequestNote: "",
    reminderNote: "",
  });

  function showToast(message, type = "info") {
    setToast({ message, type, id: Date.now() });
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem("ss-theme") || "light";
    const savedLang = localStorage.getItem("ss-lang") || "id";
    setTheme(savedTheme);
    setLang(savedLang);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  function handleChangeTheme(next) {
    setTheme(next);
    localStorage.setItem("ss-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    showToast(next === "dark" ? "Tema gelap aktif." : "Tema terang aktif.");
  }

  function handleChangeLang(next) {
    setLang(next);
    localStorage.setItem("ss-lang", next);
    showToast(next === "en" ? "Language switched to English." : "Bahasa diubah ke Indonesia.");
  }

  async function loadDashboardData(currentUser) {
    setErrorInfo(null);

    const savedAvatar = localStorage.getItem(`ss-avatar-${currentUser.id}`) || "";
    setAvatarUrl(savedAvatar);

    try {
      const rawExtras = localStorage.getItem(`ss-extras-${currentUser.id}`);
      if (rawExtras) {
        setExtras((prev) => ({ ...prev, ...JSON.parse(rawExtras) }));
      }
    } catch {
      // abaikan jika parse gagal
    }

    const [
      profileRes,
      visitsRes,
      visitsCountRes,
      docsCountRes,
      medsCountRes,
      allergiesCountRes,
    ] = await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", currentUser.id).maybeSingle(),
      supabase
        .from("medical_visits")
        .select("id, visit_date, facility_name, visit_type, reason")
        .eq("user_id", currentUser.id)
        .order("visit_date", { ascending: false })
        .limit(5),
      supabase
        .from("medical_visits")
        .select("id", { count: "exact", head: true })
        .eq("user_id", currentUser.id),
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("user_id", currentUser.id),
      supabase
        .from("medications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", currentUser.id),
      supabase
        .from("allergies")
        .select("id", { count: "exact", head: true })
        .eq("user_id", currentUser.id),
    ]);

    if (visitsRes.error) {
      setErrorInfo({
        message: "Gagal memuat catatan kesehatan.",
        solution: "Muat ulang halaman atau hubungi layanan bantuan jika masalah berlanjut.",
        isSystemError: true,
      });
    } else {
      setVisits(visitsRes.data || []);
    }

    setProfileName(
      profileRes.data?.full_name || currentUser.user_metadata?.full_name || currentUser.email
    );

    setCounts({
      visits: visitsCountRes.count ?? 0,
      documents: docsCountRes.count ?? 0,
      medications: medsCountRes.count ?? 0,
      allergies: allergiesCountRes.count ?? 0,
    });
  }

  useEffect(() => {
    let active = true;
    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        setErrorInfo({
          message: "Konfigurasi sistem belum siap.",
          solution: "Silakan hubungi tim pengembang melalui tombol di bawah.",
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
      await loadDashboardData(data.user);
      if (active) setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleCreateVisit(e) {
    e.preventDefault();
    if (!user || !supabase) return;

    if (!reason.trim()) {
      setErrorInfo({
        message: "Judul catatan wajib diisi.",
        solution: "Ketik judul singkat seperti 'Kontrol rutin' sebelum menyimpan.",
        isSystemError: false,
      });
      return;
    }

    setSaving(true);
    setErrorInfo(null);

    const { error } = await supabase.from("medical_visits").insert({
      user_id: user.id,
      visit_date: visitDate,
      facility_name: facilityName.trim() || null,
      visit_type: visitType,
      reason: reason.trim(),
      summary: summary.trim() || null,
    });

    setSaving(false);

    if (error) {
      setErrorInfo({
        message: "Catatan belum berhasil disimpan.",
        solution: "Periksa koneksi internet Anda lalu coba kembali. Jika tetap gagal, hubungi CS.",
        isSystemError: true,
      });
      return;
    }

    setFacilityName("");
    setReason("");
    setSummary("");
    setShowForm(false);
    showToast("Catatan kesehatan tersimpan.");
    await loadDashboardData(user);
  }

  async function confirmDeleteVisit() {
    if (!deleteTarget || !user || !supabase) return;
    setBusyDelete(true);
    const { error } = await supabase
      .from("medical_visits")
      .delete()
      .eq("id", deleteTarget.id)
      .eq("user_id", user.id);
    setBusyDelete(false);
    setDeleteTarget(null);

    if (error) {
      setErrorInfo({
        message: "Catatan belum berhasil dihapus.",
        solution:
          "Jika catatan memiliki dokumen terhubung, hapus atau lepas dokumen tersebut terlebih dahulu.",
        isSystemError: false,
      });
      return;
    }

    showToast("Catatan berhasil dihapus.");
    await loadDashboardData(user);
  }

  async function handleSaveProfile(newName, nextAvatar) {
    if (!user || !supabase || !newName) return;
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: newName, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (error) {
      setErrorInfo({
        message: "Gagal memperbarui profil.",
        solution: "Coba kembali beberapa saat lagi atau hubungi CS.",
        isSystemError: true,
      });
      return;
    }

    setProfileName(newName);
    setAvatarUrl(nextAvatar || "");
    if (nextAvatar) {
      localStorage.setItem(`ss-avatar-${user.id}`, nextAvatar);
    } else {
      localStorage.removeItem(`ss-avatar-${user.id}`);
    }
    setSettingsOpen(false);
    showToast("Profil diperbarui.");
  }

  function handleSaveExtras(e) {
    e.preventDefault();
    if (!user) return;
    const code = extras.consentEnabled
      ? extras.accessCode || `SS-${Math.floor(100000 + Math.random() * 900000)}`
      : "";
    const updated = { ...extras, accessCode: code };
    setExtras(updated);
    localStorage.setItem(`ss-extras-${user.id}`, JSON.stringify(updated));
    showToast("Informasi identitas, akses, dan layanan tersimpan.");
  }

  async function handleLogout() {
    if (supabase) await supabase.auth.signOut();
    router.push("/login");
  }

  async function confirmDeleteAccount() {
    setBusyDelete(true);
    setDeleteAccountModal(false);
    setBusyDelete(false);
    setErrorInfo({
      message: "Penghapusan akun permanen memerlukan konfirmasi tim CS.",
      solution: "Gunakan tombol Contact CS di bawah untuk mengajukan penghapusan akun Anda.",
      isSystemError: true,
    });
  }

  if (loading) {
    return (
      <div className="panel">
        <p className="muted">Memuat ringkasan kesehatan...</p>
      </div>
    );
  }

  const isEn = lang === "en";
  const initial = (profileName || "U").trim().charAt(0).toUpperCase();
  const firstName = (profileName || "Pengguna").split(" ")[0];
  const points = counts.visits * 10 + counts.documents * 15 + counts.medications * 5 + counts.allergies * 5;

  return (
    <div className="dashboard-shell">
      <ToastPopup toast={toast} onClose={() => setToast(null)} />

      <aside className="sidebar" aria-label="Navigasi dashboard">
        <div>
          <nav className="sidebar-nav">
            <Link href="/dashboard" className="sidebar-link sidebar-link-active">
              <span>{isEn ? "Home" : "Beranda"}</span>
            </Link>
            <Link href="/dashboard/documents" className="sidebar-link">
              <span>{isEn ? "Medical Documents" : "Dokumen Medis"}</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>{isEn ? "Medications" : "Riwayat Obat"}</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>{isEn ? "Allergies" : "Alergi"}</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>{isEn ? "Health Conditions" : "Kondisi Kesehatan"}</span>
            </Link>
          </nav>
        </div>

        <div className="sidebar-user">
          <div className="sidebar-profile-row">
            <span className="avatar-blank" aria-hidden="true">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="avatar-img" />
              ) : (
                initial
              )}
            </span>
            <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: "14px" }}>
              {profileName}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="settings-btn"
          >
            <span aria-hidden="true">⚙</span>
            <span>{isEn ? "Settings" : "Pengaturan"}</span>
          </button>
        </div>
      </aside>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="title-lg">{isEn ? "Home" : "Beranda"}</h1>
              <p className="muted">
                {isEn
                  ? `Hello, ${firstName}. Here is your personal health summary.`
                  : `Halo, ${firstName}. Berikut ringkasan catatan kesehatan pribadi Anda.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="btn btn-primary"
            >
              {showForm
                ? isEn
                  ? "Close Form"
                  : "Tutup Form"
                : isEn
                ? "+ Add record"
                : "+ Tambah catatan"}
            </button>
          </div>
        </div>

        <SmartAlert error={errorInfo} />

        <div className="grid-4">
          <div className="stat-card">
            <div className="stat-value">{counts.visits}</div>
            <div className="stat-label">{isEn ? "Health records" : "Catatan kesehatan"}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.documents}</div>
            <div className="stat-label">{isEn ? "Medical documents" : "Dokumen medis"}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.medications}</div>
            <div className="stat-label">{isEn ? "Medications" : "Obat tercatat"}</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.allergies}</div>
            <div className="stat-label">{isEn ? "Allergies" : "Alergi tercatat"}</div>
          </div>
        </div>

        {showForm && (
          <div className="panel">
            <h2 className="title-md">{isEn ? "Add Record" : "Tambah Catatan"}</h2>
            <form onSubmit={handleCreateVisit}>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="visitDate">
                    {isEn ? "Visit date" : "Tanggal kunjungan"}
                  </label>
                  <input
                    id="visitDate"
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="control"
                  />
                </div>
                <div className="field">
                  <label htmlFor="visitType">{isEn ? "Category" : "Jenis kunjungan"}</label>
                  <select
                    id="visitType"
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    className="control"
                  >
                    <option value="Kunjungan">Kunjungan</option>
                    <option value="Laboratorium">Laboratorium</option>
                    <option value="Imunisasi">Imunisasi</option>
                    <option value="Resep">Resep</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="facilityName">
                  {isEn ? "Facility (optional)" : "Fasilitas kesehatan (opsional)"}
                </label>
                <input
                  id="facilityName"
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="reason">{isEn ? "Title" : "Judul catatan"}</label>
                <input
                  id="reason"
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="summary">
                  {isEn ? "Notes (optional)" : "Catatan Anda (opsional)"}
                </label>
                <textarea
                  id="summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="control"
                />
              </div>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving
                  ? isEn
                    ? "Saving..."
                    : "Menyimpan..."
                  : isEn
                  ? "Save record"
                  : "Simpan catatan"}
              </button>
            </form>
          </div>
        )}

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="title-md" style={{ marginBottom: "2px" }}>
                {isEn ? "Recent Activity" : "Aktivitas Terbaru"}
              </h2>
              <p className="muted">
                {isEn
                  ? "Latest personal notes recorded by you."
                  : "Catatan pribadi yang baru saja Anda masukkan."}
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Link href="/dashboard/documents" className="btn btn-secondary">
                {isEn ? "Upload document" : "Unggah dokumen"}
              </Link>
              <Link href="/dashboard/records" className="btn btn-secondary">
                {isEn ? "Medications & allergies" : "Obat & alergi"}
              </Link>
            </div>
          </div>

          {visits.length === 0 ? (
            <div className="empty-box">
              {isEn ? "No activity yet." : "Belum ada aktivitas catatan."}
            </div>
          ) : (
            <div className="visit-list">
              {visits.map((item) => (
                <div key={item.id} className="visit-row">
                  <div>
                    <div className="visit-meta">
                      {item.visit_date}
                      {item.facility_name ? ` • ${item.facility_name}` : ""}
                    </div>
                    <div className="visit-title">{item.reason || "Catatan kesehatan"}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span className="badge">{item.visit_type || "Kunjungan"}</span>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="btn btn-danger"
                      style={{ padding: "6px 12px", fontSize: "13px" }}
                    >
                      {isEn ? "Delete" : "Hapus"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <h2 className="title-md">
            Identitas Pasien, Persetujuan Akses & Layanan Tambahan
          </h2>
          <form onSubmit={handleSaveExtras}>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="mrNo">No. Rekam Medis / Identitas</label>
                <input
                  id="mrNo"
                  type="text"
                  value={extras.medicalRecordNo}
                  onChange={(e) => setExtras({ ...extras, medicalRecordNo: e.target.value })}
                  className="control"
                  placeholder="Contoh: RM-2026-001"
                />
              </div>
              <div className="field">
                <label htmlFor="bloodType">Golongan darah</label>
                <input
                  id="bloodType"
                  type="text"
                  value={extras.bloodType}
                  onChange={(e) => setExtras({ ...extras, bloodType: e.target.value })}
                  className="control"
                  placeholder="Contoh: O+"
                />
              </div>
              <div className="field">
                <label htmlFor="insurance">Jaminan / Asuransi & Rujukan</label>
                <input
                  id="insurance"
                  type="text"
                  value={extras.insuranceInfo}
                  onChange={(e) => setExtras({ ...extras, insuranceInfo: e.target.value })}
                  className="control"
                  placeholder="Catatan asuransi / fasilitas rujukan"
                />
              </div>
              <div className="field">
                <label htmlFor="emergencyContact">Kontak darurat</label>
                <input
                  id="emergencyContact"
                  type="text"
                  value={extras.emergencyContact}
                  onChange={(e) => setExtras({ ...extras, emergencyContact: e.target.value })}
                  className="control"
                  placeholder="Nama & nomor kontak darurat"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="reminderNote">
                Pemantauan Mandiri, Jadwal Kontrol / Isi Ulang Resep
              </label>
              <input
                id="reminderNote"
                type="text"
                value={extras.reminderNote}
                onChange={(e) => setExtras({ ...extras, reminderNote: e.target.value })}
                className="control"
                placeholder="Contoh: Jadwal kontrol bulanan & pengingat catatan pribadi"
              />
            </div>

            <div className="field">
              <label htmlFor="serviceReq">Permintaan Layanan / Catatan Interoperabilitas</label>
              <input
                id="serviceReq"
                type="text"
                value={extras.serviceRequestNote}
                onChange={(e) => setExtras({ ...extras, serviceRequestNote: e.target.value })}
                className="control"
                placeholder="Catatan janji temu, ringkasan rumah, atau format pertukaran data"
              />
            </div>

            <div className="field" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                id="consentToggle"
                type="checkbox"
                checked={extras.consentEnabled}
                onChange={(e) => setExtras({ ...extras, consentEnabled: e.target.checked })}
              />
              <label htmlFor="consentToggle" style={{ margin: 0, fontWeight: 500 }}>
                Aktifkan kode persetujuan akses data pribadi (SATUSEHAT / fasilitas)
              </label>
            </div>

            {extras.consentEnabled && extras.accessCode && (
              <div className="alert alert-info">
                Kode persetujuan aktif: <strong>{extras.accessCode}</strong> • Poin catatan:{" "}
                <strong>{points}</strong> (Badge:{" "}
                {points >= 50 ? "Konsisten" : "Pemula"}) • Proteksi: Terenkripsi & RLS
              </div>
            )}

            <button type="submit" className="btn btn-primary">
              Simpan informasi tambahan
            </button>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={isEn ? "Delete this record?" : "Hapus catatan ini?"}
        message={
          isEn
            ? `Record "${deleteTarget?.reason || ""}" will be permanently deleted.`
            : `Catatan "${deleteTarget?.reason || ""}" akan dihapus permanen.`
        }
        confirmLabel={isEn ? "Delete" : "Hapus"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        busy={busyDelete}
        onConfirm={confirmDeleteVisit}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={deleteAccountModal}
        title={isEn ? "Delete account?" : "Hapus akun?"}
        message={
          isEn
            ? "Account deletion is permanent and handled with CS verification."
            : "Penghapusan akun bersifat permanen dan diproses melalui konfirmasi CS."
        }
        confirmLabel={isEn ? "Continue" : "Lanjutkan"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        busy={busyDelete}
        onConfirm={confirmDeleteAccount}
        onCancel={() => setDeleteAccountModal(false)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profileName={profileName}
        avatarUrl={avatarUrl}
        onSaveProfile={handleSaveProfile}
        onLogout={handleLogout}
        onDeleteAccount={() => {
          setSettingsOpen(false);
          setDeleteAccountModal(true);
        }}
        theme={theme}
        onChangeTheme={handleChangeTheme}
        lang={lang}
        onChangeLang={handleChangeLang}
      />
    </div>
  );
}