"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [user, setUser] = useState(null);
  const [profileName, setProfileName] = useState("");
  const [visits, setVisits] = useState([]);
  const [counts, setCounts] = useState({
    visits: 0,
    documents: 0,
    medications: 0,
    allergies: 0,
  });

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [facilityName, setFacilityName] = useState("");
  const [visitType, setVisitType] = useState("Kunjungan");
  const [reason, setReason] = useState("");
  const [summary, setSummary] = useState("");

  async function loadDashboardData(currentUser) {
    setErrorMsg("");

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
        .limit(10),
      supabase.from("medical_visits").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("documents").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("medications").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("allergies").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
    ]);

    if (visitsRes.error) {
      setErrorMsg("Gagal memuat catatan kesehatan.");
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
        router.push("/login");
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

    if (!reason.trim() && !summary.trim()) {
      setErrorMsg("Isi judul/alasan atau catatan sebelum menyimpan.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    const { error } = await supabase.from("medical_visits").insert({
      user_id: user.id,
      visit_date: visitDate,
      facility_name: facilityName.trim() || null,
      visit_type: visitType,
      reason: reason.trim() || null,
      summary: summary.trim() || null,
    });

    setSaving(false);

    if (error) {
      setErrorMsg("Catatan belum berhasil disimpan.");
      return;
    }

    setFacilityName("");
    setReason("");
    setSummary("");
    setShowForm(false);
    await loadDashboardData(user);
  }

  async function handleDeleteVisit(id) {
    if (!user || !supabase) return;
    const confirmed = window.confirm("Hapus catatan ini secara permanen?");
    if (!confirmed) return;

    const { error } = await supabase
      .from("medical_visits")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      setErrorMsg("Catatan belum berhasil dihapus. Jika ada dokumen terhubung, hapus/lepas dokumennya terlebih dahulu.");
      return;
    }

    await loadDashboardData(user);
  }

  async function handleLogout() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/login");
  }

  if (loading) {
    return (
      <div className="panel">
        <p className="muted">Memuat ringkasan kesehatan...</p>
      </div>
    );
  }

  const firstName = (profileName || "Pengguna").split(" ")[0];

  return (
    <div className="dashboard-shell">
      <aside className="sidebar" aria-label="Navigasi dashboard">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <img src="/Sehat Saku.svg" alt="Logo Sehat Saku" className="brand-logo" />
            <strong>Sehat Saku</strong>
          </div>

          <nav className="sidebar-nav">
            <Link href="/dashboard" className="sidebar-link sidebar-link-active">
              <span>Beranda</span>
            </Link>
            <Link href="/dashboard/documents" className="sidebar-link">
              <span>Dokumen Medis</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>Riwayat Obat</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>Alergi</span>
            </Link>
            <Link href="/dashboard/records" className="sidebar-link">
              <span>Kondisi Kesehatan</span>
            </Link>
          </nav>
        </div>

        <div className="sidebar-user">
          <div style={{ fontWeight: 600, color: "var(--ink)" }}>{profileName}</div>
          <div className="muted" style={{ fontSize: "12px", marginBottom: "10px" }}>
            {user?.email}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-secondary"
            style={{ width: "100%", padding: "8px 12px", fontSize: "13px" }}
          >
            Keluar
          </button>
        </div>
      </aside>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="title-lg">Beranda</h1>
              <p className="muted">
                Halo, {firstName}. Berikut ringkasan catatan kesehatan pribadi Anda.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="btn btn-primary"
            >
              {showForm ? "Tutup Form" : "+ Tambah catatan"}
            </button>
          </div>
        </div>

        {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

        <div className="grid-4">
          <div className="stat-card">
            <div className="stat-value">{counts.visits}</div>
            <div className="stat-label">Catatan kesehatan</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.documents}</div>
            <div className="stat-label">Dokumen medis</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.medications}</div>
            <div className="stat-label">Obat tercatat</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{counts.allergies}</div>
            <div className="stat-label">Alergi tercatat</div>
          </div>
        </div>

        {showForm && (
          <div className="panel">
            <h2 className="title-md">Tambah Catatan</h2>
            <form onSubmit={handleCreateVisit}>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="visitDate">Tanggal kunjungan</label>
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
                  <label htmlFor="visitType">Jenis kunjungan</label>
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
                <label htmlFor="facilityName">Fasilitas kesehatan (opsional)</label>
                <input
                  id="facilityName"
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="control"
                  placeholder="Contoh: Puskesmas / Klinik / RS"
                />
              </div>

              <div className="field">
                <label htmlFor="reason">Judul catatan</label>
                <input
                  id="reason"
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="control"
                  placeholder="Contoh: Kontrol rutin, Hasil laboratorium"
                />
              </div>

              <div className="field">
                <label htmlFor="summary">Catatan Anda (opsional)</label>
                <textarea
                  id="summary"
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="control"
                  placeholder="Tulis dengan kata-kata Anda sendiri."
                />
              </div>

              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Menyimpan..." : "Simpan catatan"}
              </button>
            </form>
          </div>
        )}

        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="title-md" style={{ marginBottom: "2px" }}>Riwayat Kesehatan</h2>
              <p className="muted">Catatan pribadi yang Anda masukkan sendiri.</p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Link href="/dashboard/documents" className="btn btn-secondary">
                Unggah dokumen
              </Link>
              <Link href="/dashboard/records" className="btn btn-secondary">
                Obat & alergi
              </Link>
            </div>
          </div>

          {visits.length === 0 ? (
            <div className="empty-box">
              Belum ada catatan kesehatan. Klik “+ Tambah catatan” untuk memulai.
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
                      onClick={() => handleDeleteVisit(item.id)}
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
      </div>
    </div>
  );
}