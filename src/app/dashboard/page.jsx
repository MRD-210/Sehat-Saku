"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import {
  listRecordsByType,
  createRecordByType,
  deleteRecordByType,
} from "../../services/records-service";
import {
  listDocuments,
  uploadPrivateDocument,
  createDocumentSignedUrl,
  deletePrivateDocument,
  validateDocumentFile,
} from "../../services/documents-service";
import ConfirmModal from "../../components/ConfirmModal";
import PasswordConfirmModal from "../../components/PasswordConfirmModal";
import SettingsModal from "../../components/SettingsModal";
import SmartAlert from "../../components/SmartAlert";
import ToastPopup from "../../components/ToastPopup";

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState(null);
  const [profileName, setProfileName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [activeSection, setActiveSection] = useState("home");

  const [allVisits, setAllVisits] = useState([]);
  const [counts, setCounts] = useState({
    visits: 0,
    documents: 0,
    medications: 0,
    allergies: 0,
  });
  const [visitSearch, setVisitSearch] = useState("");
  const [visitCategoryFilter, setVisitCategoryFilter] = useState("ALL");
  const [visitPage, setVisitPage] = useState(1);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);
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
  const [recNotes, setRecNotes] = useState("");

  const [docs, setDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docSearch, setDocSearch] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("ALL");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState(null);

  const [theme, setTheme] = useState("light");
  const [lang, setLang] = useState("id");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteAccountConfirmOpen, setDeleteAccountConfirmOpen] = useState(false);
  const [deleteAccountPasswordOpen, setDeleteAccountPasswordOpen] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState("");
  const [busyDelete, setBusyDelete] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [facilityName, setFacilityName] = useState("");
  const [visitType, setVisitType] = useState("Visit");
  const [reason, setReason] = useState("");
  const [summary, setSummary] = useState("");

  const isEn = lang === "en";
  const pageSize = 5;

  function showToast(message, type = "info") {
    setToast({ message, type, id: Date.now() });
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem("ss-theme") || "light";
    const savedLang = localStorage.getItem("ss-lang") || "id";
    setTheme(savedTheme);
    setLang(savedLang);
    document.documentElement.setAttribute("data-theme", savedTheme);

    function handleLangEvent(e) {
      if (e?.detail === "en" || e?.detail === "id") {
        setLang(e.detail);
      }
    }
    window.addEventListener("ss-lang-change", handleLangEvent);

    try {
      const rawTaken = localStorage.getItem("ss-med-taken");
      if (rawTaken) setTakenMap(JSON.parse(rawTaken));
    } catch {
      // ignore
    }

    return () => window.removeEventListener("ss-lang-change", handleLangEvent);
  }, []);

  function handleChangeTheme(next) {
    setTheme(next);
    localStorage.setItem("ss-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    showToast(
      next === "dark"
        ? isEn
          ? "Dark theme enabled."
          : "Tema gelap aktif."
        : isEn
        ? "Light theme enabled."
        : "Tema terang aktif."
    );
  }

  function handleChangeLang(next) {
    setLang(next);
    localStorage.setItem("ss-lang", next);
    window.dispatchEvent(new CustomEvent("ss-lang-change", { detail: next }));
    showToast(next === "en" ? "Language set to English." : "Bahasa diubah ke Indonesia.");
  }

  async function loadDashboardData(currentUser) {
    setErrorInfo(null);
    setPhoneNumber(localStorage.getItem(`ss-phone-${currentUser.id}`) || "");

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
        .select("id, visit_date, facility_name, visit_type, reason, summary, created_at")
        .eq("user_id", currentUser.id)
        .order("visit_date", { ascending: false }),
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
        message: isEn ? "Failed to load health records." : "Gagal memuat catatan kesehatan.",
        solution: isEn ? "Reload the page and try again." : "Muat ulang halaman lalu coba lagi.",
        isSystemError: true,
      });
    } else {
      setAllVisits(visitsRes.data || []);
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

  async function loadSectionData(section, uid) {
    if (!uid) return;
    if (section === "documents") {
      setLoadingDocs(true);
      const { data, error } = await listDocuments(uid);
      setLoadingDocs(false);
      if (!error) setDocs(data || []);
    } else if (
      section === "medications" ||
      section === "allergies" ||
      section === "conditions"
    ) {
      setLoadingRecords(true);
      const { data, error } = await listRecordsByType(section, uid);
      setLoadingRecords(false);
      if (!error) setRecords(data || []);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        setErrorInfo({
          message: "System configuration is not ready.",
          solution: "Please contact support.",
          isSystemError: true,
        });
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      const sessionUser = data?.session?.user;
      if (!sessionUser) {
        router.replace("/login");
        return;
      }
      setUser(sessionUser);
      await loadDashboardData(sessionUser);
      if (active) setLoading(false);
    }
    init();
    return () => {
      active = false;
    };
  }, [router]);

  function handleSelectSection(section) {
    setActiveSection(section);
    setSelectedVisit(null);
    setErrorInfo(null);
    if (user) {
      loadSectionData(section, user.id);
    }
  }

  const filteredVisits = useMemo(() => {
    return allVisits.filter((item) => {
      const q = visitSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.reason || "").toLowerCase().includes(q) ||
        (item.facility_name || "").toLowerCase().includes(q) ||
        (item.visit_type || "").toLowerCase().includes(q);
      const matchesCat =
        visitCategoryFilter === "ALL" || item.visit_type === visitCategoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [allVisits, visitSearch, visitCategoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredVisits.length / pageSize));
  const pagedVisits = filteredVisits.slice((visitPage - 1) * pageSize, visitPage * pageSize);

  const filteredDocs = useMemo(() => {
    return docs.filter((item) => {
      const q = docSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.original_filename || "").toLowerCase().includes(q);
      const ext = (item.original_filename || "").split(".").pop()?.toLowerCase() || "";
      const matchesType =
        docTypeFilter === "ALL" ||
        (docTypeFilter === "PDF" && ext === "pdf") ||
        (docTypeFilter === "IMG" && ["jpg", "jpeg", "png"].includes(ext));
      return matchesSearch && matchesType;
    });
  }, [docs, docSearch, docTypeFilter]);

  async function handleCreateVisit(e) {
    e.preventDefault();
    if (!user || !supabase) return;

    if (!reason.trim()) {
      setErrorInfo({
        message: isEn ? "Record title is required." : "Judul catatan wajib diisi.",
        solution: isEn
          ? "Enter a short title before saving."
          : "Ketik judul singkat seperti 'Kontrol rutin' sebelum menyimpan.",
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
        message: isEn ? "Record could not be saved." : "Catatan belum berhasil disimpan.",
        solution: isEn ? "Try again in a moment." : "Coba kembali beberapa saat lagi.",
        isSystemError: true,
      });
      return;
    }

    setFacilityName("");
    setReason("");
    setSummary("");
    setShowForm(false);
    showToast(isEn ? "Health record saved." : "Catatan kesehatan tersimpan.");
    await loadDashboardData(user);
  }

  async function handleCreateRecord(e) {
    e.preventDefault();
    if (!user) return;
    setSavingRecord(true);
    setErrorInfo(null);

    let payload = null;
    if (activeSection === "medications") {
      payload = {
        medication_name: medName.trim(),
        dosage: dosage.trim() || null,
        frequency: frequency.trim() || null,
        status: medStatus,
        notes: recNotes.trim() || null,
      };
    } else if (activeSection === "allergies") {
      payload = {
        allergen_name: allergenName.trim(),
        reaction: reaction.trim() || null,
        severity,
        notes: recNotes.trim() || null,
      };
    } else {
      payload = {
        condition_name: conditionName.trim(),
        status: condStatus,
        notes: recNotes.trim() || null,
      };
    }

    const { error } = await createRecordByType(activeSection, user.id, payload);
    setSavingRecord(false);

    if (error) {
      setErrorInfo({
        message: isEn ? "Entry could not be saved." : "Catatan belum berhasil disimpan.",
        solution: isEn ? "Check your form fields and try again." : "Periksa kembali isian form lalu coba lagi.",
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
    setRecNotes("");
    showToast(isEn ? "Entry saved." : "Catatan tersimpan.");
    await Promise.all([loadSectionData(activeSection, user.id), loadDashboardData(user)]);
  }

  function handleDocFileChange(e) {
    setErrorInfo(null);
    const picked = e.target.files?.[0] || null;
    if (!picked) {
      setDocFile(null);
      return;
    }
    const err = validateDocumentFile(picked);
    if (err) {
      setErrorInfo({
        message: err,
        solution: isEn
          ? "Use PDF, JPG/JPEG, or PNG up to 10 MB."
          : "Gunakan berkas PDF, JPG/JPEG, atau PNG maks. 10 MB.",
        isSystemError: false,
      });
      setDocFile(null);
      e.target.value = "";
      return;
    }
    setDocFile(picked);
  }

  async function handleUploadDoc(e) {
    e.preventDefault();
    if (!user || !docFile) return;
    setUploadingDoc(true);
    setErrorInfo(null);

    const { error } = await uploadPrivateDocument({
      userId: user.id,
      title: docTitle,
      file: docFile,
    });

    setUploadingDoc(false);
    if (error) {
      setErrorInfo({
        message: error.message,
        solution: isEn ? "Ensure the storage bucket is active." : "Pastikan bucket penyimpanan aktif.",
        isSystemError: true,
      });
      return;
    }

    setDocTitle("");
    setDocFile(null);
    const inputEl = document.getElementById("dashDocFile");
    if (inputEl) inputEl.value = "";
    showToast(isEn ? "Document uploaded privately." : "Dokumen berhasil diunggah.");
    await Promise.all([loadSectionData("documents", user.id), loadDashboardData(user)]);
  }

  async function handleOpenDoc(storagePath) {
    const { signedUrl, error } = await createDocumentSignedUrl(storagePath, 60);
    if (error || !signedUrl) {
      setErrorInfo({
        message: isEn ? "Unable to open document." : "Tidak dapat membuka dokumen.",
        solution: isEn ? "Try again shortly." : "Coba kembali sebentar lagi.",
        isSystemError: true,
      });
      return;
    }
    window.open(signedUrl, "_blank", "noopener,noreferrer");
  }

  async function confirmDeleteItem() {
    if (!deleteTarget || !user || !supabase) return;
    setBusyDelete(true);

    let err = null;
    if (deleteTarget.kind === "visit") {
      const res = await supabase
        .from("medical_visits")
        .delete()
        .eq("id", deleteTarget.id)
        .eq("user_id", user.id);
      err = res.error;
      if (selectedVisit?.id === deleteTarget.id) setSelectedVisit(null);
    } else if (deleteTarget.kind === "document") {
      const res = await deletePrivateDocument({
        userId: user.id,
        docId: deleteTarget.id,
        storagePath: deleteTarget.storage_path,
      });
      err = res.error;
    } else {
      const res = await deleteRecordByType(deleteTarget.kind, user.id, deleteTarget.id);
      err = res.error;
    }

    setBusyDelete(false);
    setDeleteTarget(null);

    if (err) {
      setErrorInfo({
        message: isEn ? "Item could not be deleted." : "Data belum berhasil dihapus.",
        solution: isEn ? "Try again later." : "Coba kembali nanti.",
        isSystemError: false,
      });
      return;
    }

    showToast(isEn ? "Item deleted." : "Data berhasil dihapus.");
    await Promise.all([loadSectionData(activeSection, user.id), loadDashboardData(user)]);
  }

  async function handleSaveProfile(newName, nextPhone) {
    if (!user || !supabase || !newName) return;
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: newName, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (error) {
      setErrorInfo({
        message: isEn ? "Failed to update profile." : "Gagal memperbarui profil.",
        solution: isEn ? "Please try again." : "Silakan coba lagi.",
        isSystemError: true,
      });
      return;
    }

    setProfileName(newName);
    setPhoneNumber(nextPhone || "");
    localStorage.setItem(`ss-phone-${user.id}`, nextPhone || "");
    showToast(isEn ? "Changes saved." : "Perubahan disimpan.");
  }

  async function handleChangeEmail(newEmail) {
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    if (error) {
      showToast(error.message, "error");
      return;
    }
    showToast(
      isEn
        ? "Confirmation link sent to your new email."
        : "Tautan konfirmasi telah dikirim ke email baru Anda."
    );
  }

  async function handleChangePassword(newPassword) {
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showToast(error.message, "error");
      return;
    }
    showToast(isEn ? "Password updated." : "Kata sandi berhasil diperbarui.");
  }

  async function handleLogout() {
    if (supabase) await supabase.auth.signOut();
    router.replace("/login");
  }

  function handleConfirmDeleteAccountChoice() {
    setDeleteAccountConfirmOpen(false);
    setDeleteAccountError("");
    setDeleteAccountPasswordOpen(true);
  }

  async function handleVerifyPasswordAndDeleteAccount(enteredPassword) {
    if (!user?.email || !supabase) return;
    setBusyDelete(true);
    setDeleteAccountError("");

    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: enteredPassword,
    });

    if (authErr) {
      setBusyDelete(false);
      setDeleteAccountError(
        isEn
          ? "Password does not match. Please try again."
          : "Kata sandi tidak sesuai. Silakan coba lagi."
      );
      return;
    }

    const { error: rpcError } = await supabase.rpc("delete_own_user");

    if (rpcError) {
      setBusyDelete(false);
      setDeleteAccountError(
        isEn
          ? "Database function delete_own_user is not active yet."
          : "Fungsi database delete_own_user belum aktif."
      );
      return;
    }

    localStorage.removeItem(`ss-phone-${user.id}`);
    await supabase.auth.signOut();

    setBusyDelete(false);
    setDeleteAccountPasswordOpen(false);
    router.replace("/login");
  }

  function toggleTaken(id) {
    setTakenMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem("ss-med-taken", JSON.stringify(next));
      return next;
    });
  }

  if (loading) {
    return (
      <div className="dashboard-content">
        <div className="panel">
          <p className="muted">
            {isEn ? "Loading health summary..." : "Memuat ringkasan kesehatan..."}
          </p>
        </div>
      </div>
    );
  }

  const firstName = (profileName || (isEn ? "User" : "Pengguna")).split(" ")[0];

  return (
    <div className="dashboard-shell">
      <ToastPopup toast={toast} onClose={() => setToast(null)} />

      <aside className="sidebar" aria-label={isEn ? "Dashboard navigation" : "Navigasi dashboard"}>
        <div>
          <nav className="sidebar-nav">
            <button
              type="button"
              onClick={() => handleSelectSection("home")}
              className={activeSection === "home" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Home" : "Beranda"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("history")}
              className={activeSection === "history" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Health History" : "Riwayat Kesehatan"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("documents")}
              className={activeSection === "documents" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Medical Documents" : "Dokumen Medis"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("medications")}
              className={activeSection === "medications" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Medications" : "Riwayat Obat"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("allergies")}
              className={activeSection === "allergies" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Allergies" : "Alergi"}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectSection("conditions")}
              className={activeSection === "conditions" ? "sidebar-link sidebar-link-active" : "sidebar-link"}
            >
              <span>{isEn ? "Health Conditions" : "Kondisi Kesehatan"}</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-user">
          <div style={{ fontWeight: 600, color: "var(--ink)", fontSize: "14px" }}>
            {profileName}
          </div>
          <div className="visit-meta" style={{ marginBottom: "10px" }}>
            {user?.email}
          </div>
          <button type="button" onClick={() => setSettingsOpen(true)} className="settings-btn">
            <span aria-hidden="true">⚙</span>
            <span>{isEn ? "Profile & Settings" : "Profil dan Pengaturan"}</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-content">
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h1 className="title-lg">
                {activeSection === "home" && (isEn ? "Home" : "Beranda")}
                {activeSection === "history" && (isEn ? "Health History" : "Riwayat Kesehatan")}
                {activeSection === "documents" && (isEn ? "Medical Documents" : "Dokumen Medis")}
                {activeSection === "medications" && (isEn ? "Medications" : "Riwayat Obat")}
                {activeSection === "allergies" && (isEn ? "Allergies" : "Alergi")}
                {activeSection === "conditions" && (isEn ? "Health Conditions" : "Kondisi Kesehatan")}
              </h1>
              <p className="muted">
                {activeSection === "home"
                  ? isEn
                    ? `Hello, ${firstName}. Here is your personal health summary.`
                    : `Selamat datang, ${firstName}. Berikut ringkasan catatan kesehatan Anda.`
                  : activeSection === "history"
                  ? `${counts.visits} ${isEn ? "records saved" : "catatan tersimpan"}`
                  : isEn
                  ? "Only you can access your personal records."
                  : "Catatan ini adalah catatan pribadi yang Anda masukkan sendiri."}
              </p>
            </div>

            {(activeSection === "home" || activeSection === "history") && !selectedVisit && (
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
            )}
          </div>
        </div>

        <SmartAlert error={errorInfo} />

        {showForm && (activeSection === "home" || activeSection === "history") && (
          <div className="panel">
            <h2 className="title-md">{isEn ? "Add Record" : "Tambah Catatan"}</h2>
            <form onSubmit={handleCreateVisit}>
              <div className="grid-2">
                <div className="field">
                  <label htmlFor="visitDate">
                    {isEn ? "Visit date (required)" : "Tanggal kunjungan (wajib)"}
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
                    <option value="Visit">{isEn ? "Visit" : "Kunjungan"}</option>
                    <option value="Laboratory">{isEn ? "Laboratory" : "Laboratorium"}</option>
                    <option value="Immunization">{isEn ? "Immunization" : "Imunisasi"}</option>
                    <option value="Prescription">{isEn ? "Prescription" : "Resep"}</option>
                    <option value="Other">{isEn ? "Other" : "Lainnya"}</option>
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
                  placeholder={isEn ? "e.g. City Clinic" : "Contoh: Puskesmas Kebayoran Baru"}
                />
              </div>
              <div className="field">
                <label htmlFor="reason">
                  {isEn ? "Title (required)" : "Judul catatan (wajib)"}
                </label>
                <input
                  id="reason"
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="control"
                  placeholder={isEn ? "e.g. Routine checkup" : "Contoh: Kontrol rutin, Hasil laboratorium"}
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
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
                  {isEn ? "Cancel" : "Batal"}
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? (isEn ? "Saving..." : "Menyimpan...") : isEn ? "Save record" : "Simpan catatan"}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeSection === "home" && (
          <>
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

            {allVisits.length === 0 ? (
              <div className="panel">
                <h2 className="title-md">{isEn ? "Get started" : "Mulai dengan satu catatan"}</h2>
                <div className="visit-list">
                  <div className="visit-row">
                    <div>
                      <div className="visit-title">1. {isEn ? "Add your first record" : "Tambah catatan pertama"}</div>
                      <div className="visit-meta">{isEn ? "Start with your latest visit." : "Mulai dengan kunjungan terakhir Anda."}</div>
                    </div>
                    <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary">
                      {isEn ? "Add" : "Tambah"}
                    </button>
                  </div>
                  <div className="visit-row">
                    <div>
                      <div className="visit-title">2. {isEn ? "Upload medical documents" : "Unggah dokumen medis"}</div>
                      <div className="visit-meta">{isEn ? "Store lab results privately." : "Simpan hasil lab atau surat rujukan secara privat."}</div>
                    </div>
                    <button type="button" onClick={() => handleSelectSection("documents")} className="btn btn-secondary">
                      {isEn ? "Open" : "Buka"}
                    </button>
                  </div>
                  <div className="visit-row">
                    <div>
                      <div className="visit-title">3. {isEn ? "Log medications or allergies" : "Catat obat atau alergi"}</div>
                      <div className="visit-meta">{isEn ? "Keep personal notes organized." : "Tambahkan jika Anda ingin menyimpannya."}</div>
                    </div>
                    <button type="button" onClick={() => handleSelectSection("medications")} className="btn btn-secondary">
                      {isEn ? "Open" : "Buka"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid-2" style={{ gridTemplateColumns: "2fr 1fr", alignItems: "start" }}>
                <div className="panel">
                  <div className="panel-header">
                    <h2 className="title-md" style={{ margin: 0 }}>{isEn ? "Recent activity" : "Aktivitas terbaru"}</h2>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("history")}
                      className="btn btn-secondary"
                      style={{ padding: "4px 10px", fontSize: "12px" }}
                    >
                      {isEn ? "View all" : "Lihat semua"}
                    </button>
                  </div>
                  <div className="visit-list">
                    {allVisits.slice(0, 5).map((item) => (
                      <div key={item.id} className="visit-row">
                        <div>
                          <div className="visit-title">{item.reason}</div>
                          <div className="visit-meta">
                            {item.facility_name || "-"} • {item.visit_date}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSection("history");
                            setSelectedVisit(item);
                          }}
                          className="btn btn-secondary"
                          style={{ padding: "6px 10px", fontSize: "12px" }}
                        >
                          {isEn ? "Details" : "Detail"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel">
                  <h2 className="title-md">{isEn ? "Quick access" : "Akses cepat"}</h2>
                  <div className="visit-list">
                    <button type="button" onClick={() => handleSelectSection("history")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
                      <span>{isEn ? "View health history" : "Lihat riwayat kesehatan"}</span>
                      <span>›</span>
                    </button>
                    <button type="button" onClick={() => handleSelectSection("documents")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
                      <span>{isEn ? "Upload document" : "Unggah dokumen"}</span>
                      <span>›</span>
                    </button>
                    <button type="button" onClick={() => handleSelectSection("allergies")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
                      <span>{isEn ? "View allergies" : "Lihat alergi"}</span>
                      <span>›</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeSection === "history" && (
          selectedVisit ? (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <div className="visit-meta">
                    {selectedVisit.visit_date} • {selectedVisit.visit_type}
                  </div>
                  <h2 className="title-lg" style={{ marginTop: "4px" }}>{selectedVisit.reason}</h2>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" onClick={() => setSelectedVisit(null)} className="btn btn-secondary">
                    {isEn ? "Back to list" : "Kembali ke daftar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ ...selectedVisit, kind: "visit", label: selectedVisit.reason })}
                    className="btn btn-danger"
                  >
                    {isEn ? "Delete" : "Hapus"}
                  </button>
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: "16px" }}>
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Facility" : "Fasilitas"}</div>
                  <div style={{ fontWeight: 600 }}>{selectedVisit.facility_name || "-"}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Category" : "Jenis kunjungan"}</div>
                  <div style={{ fontWeight: 600 }}>{selectedVisit.visit_type}</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-label" style={{ marginBottom: "6px" }}>{isEn ? "Summary" : "Ringkasan"}</div>
                <p style={{ margin: 0, fontSize: "14px" }}>
                  {selectedVisit.summary || (isEn ? "No summary notes." : "Belum ada catatan ringkasan.")}
                </p>
              </div>
            </div>
          ) : (
            <div className="panel">
              <div className="grid-2" style={{ marginBottom: "14px" }}>
                <input
                  type="text"
                  value={visitSearch}
                  onChange={(e) => {
                    setVisitSearch(e.target.value);
                    setVisitPage(1);
                  }}
                  className="control"
                  placeholder={isEn ? "Search title, facility, or category" : "Cari judul, fasilitas, atau kategori"}
                />
                <select
                  value={visitCategoryFilter}
                  onChange={(e) => {
                    setVisitCategoryFilter(e.target.value);
                    setVisitPage(1);
                  }}
                  className="control"
                >
                  <option value="ALL">{isEn ? "All categories" : "Semua kategori"}</option>
                  <option value="Visit">{isEn ? "Visit" : "Kunjungan"}</option>
                  <option value="Laboratory">{isEn ? "Laboratory" : "Laboratorium"}</option>
                  <option value="Immunization">{isEn ? "Immunization" : "Imunisasi"}</option>
                  <option value="Prescription">{isEn ? "Prescription" : "Resep"}</option>
                  <option value="Other">{isEn ? "Other" : "Lainnya"}</option>
                </select>
              </div>

              {pagedVisits.length === 0 ? (
                <div className="empty-box">{isEn ? "No records match." : "Belum ada catatan yang cocok."}</div>
              ) : (
                <div className="visit-list">
                  {pagedVisits.map((item) => (
                    <div key={item.id} className="visit-row">
                      <div>
                        <div className="visit-meta">
                          {item.visit_date} • {item.facility_name || "-"}
                        </div>
                        <div className="visit-title">{item.reason}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="badge">{item.visit_type}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedVisit(item)}
                          className="btn btn-secondary"
                          style={{ padding: "6px 12px", fontSize: "13px" }}
                        >
                          {isEn ? "View details" : "Lihat detail"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px" }}>
                <button
                  type="button"
                  disabled={visitPage <= 1}
                  onClick={() => setVisitPage((p) => p - 1)}
                  className="btn btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "13px" }}
                >
                  {isEn ? "Previous" : "Sebelumnya"}
                </button>
                <span className="muted">
                  {isEn ? `Page ${visitPage} of ${totalPages}` : `Halaman ${visitPage} dari ${totalPages}`}
                </span>
                <button
                  type="button"
                  disabled={visitPage >= totalPages}
                  onClick={() => setVisitPage((p) => p + 1)}
                  className="btn btn-secondary"
                  style={{ padding: "6px 12px", fontSize: "13px" }}
                >
                  {isEn ? "Next" : "Berikutnya"}
                </button>
              </div>
            </div>
          )
        )}

        {activeSection === "documents" && (
          <>
            <div className="panel">
              <h2 className="title-md">{isEn ? "Upload new document" : "Unggah dokumen baru"}</h2>
              <form onSubmit={handleUploadDoc}>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="dashDocTitle">{isEn ? "Document title" : "Judul dokumen"}</label>
                    <input
                      id="dashDocTitle"
                      type="text"
                      required
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      className="control"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="dashDocFile">
                      {isEn ? "File (PDF, JPG, PNG — max 10 MB)" : "Pilih file (PDF, JPG, PNG — maks. 10 MB)"}
                    </label>
                    <input
                      id="dashDocFile"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                      required
                      onChange={handleDocFileChange}
                      className="control"
                    />
                  </div>
                </div>
                <button type="submit" disabled={uploadingDoc || !docFile} className="btn btn-primary">
                  {uploadingDoc ? (isEn ? "Uploading..." : "Mengunggah...") : isEn ? "Upload document" : "Unggah dokumen"}
                </button>
              </form>
            </div>

            <div className="panel">
              <div className="grid-2" style={{ marginBottom: "14px" }}>
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  className="control"
                  placeholder={isEn ? "Search document name" : "Cari nama dokumen"}
                />
                <select
                  value={docTypeFilter}
                  onChange={(e) => setDocTypeFilter(e.target.value)}
                  className="control"
                >
                  <option value="ALL">{isEn ? "All types" : "Semua jenis"}</option>
                  <option value="PDF">PDF</option>
                  <option value="IMG">{isEn ? "Images (JPG/PNG)" : "Gambar (JPG/PNG)"}</option>
                </select>
              </div>

              {loadingDocs ? (
                <p className="muted">{isEn ? "Loading documents..." : "Memuat dokumen..."}</p>
              ) : filteredDocs.length === 0 ? (
                <div className="empty-box">{isEn ? "No documents uploaded yet." : "Belum ada dokumen yang diunggah."}</div>
              ) : (
                <div className="visit-list">
                  {filteredDocs.map((item) => (
                    <div key={item.id} className="visit-row">
                      <div>
                        <div className="visit-meta">
                          {item.original_filename} • {Math.max(1, Math.round(item.file_size_bytes / 1024))} KB
                        </div>
                        <div className="visit-title">{item.title}</div>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button type="button" onClick={() => handleOpenDoc(item.storage_path)} className="btn btn-secondary" style={{ padding: "6px 12px", fontSize: "13px" }}>
                          {isEn ? "Open" : "Lihat"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ ...item, kind: "document", label: item.title })}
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
          </>
        )}

        {(activeSection === "medications" || activeSection === "allergies" || activeSection === "conditions") && (
          <>
            <div className="panel">
              <h2 className="title-md">{isEn ? "Add entry" : "Tambah catatan"}</h2>
              <form onSubmit={handleCreateRecord}>
                {activeSection === "medications" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dMedName">{isEn ? "Medication name" : "Nama obat"}</label>
                      <input id="dMedName" type="text" required value={medName} onChange={(e) => setMedName(e.target.value)} className="control" />
                    </div>
                    <div className="field">
                      <label htmlFor="dMedStatus">{isEn ? "Status" : "Status"}</label>
                      <select id="dMedStatus" value={medStatus} onChange={(e) => setMedStatus(e.target.value)} className="control">
                        <option value="taking">{isEn ? "In use" : "Sedang digunakan"}</option>
                        <option value="stopped">{isEn ? "Stopped" : "Dihentikan"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="dDosage">{isEn ? "Dosage (optional)" : "Dosis (opsional)"}</label>
                      <input id="dDosage" type="text" value={dosage} onChange={(e) => setDosage(e.target.value)} className="control" />
                    </div>
                    <div className="field">
                      <label htmlFor="dFrequency">{isEn ? "Frequency (optional)" : "Frekuensi (opsional)"}</label>
                      <input id="dFrequency" type="text" value={frequency} onChange={(e) => setFrequency(e.target.value)} className="control" />
                    </div>
                  </div>
                )}

                {activeSection === "allergies" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dAllergen">{isEn ? "Allergen" : "Alergen"}</label>
                      <input id="dAllergen" type="text" required value={allergenName} onChange={(e) => setAllergenName(e.target.value)} className="control" />
                    </div>
                    <div className="field">
                      <label htmlFor="dSeverity">{isEn ? "Level" : "Tingkat"}</label>
                      <select id="dSeverity" value={severity} onChange={(e) => setSeverity(e.target.value)} className="control">
                        <option value="mild">{isEn ? "Mild" : "Ringan"}</option>
                        <option value="moderate">{isEn ? "Moderate" : "Sedang"}</option>
                        <option value="severe">{isEn ? "Severe" : "Berat"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="dReaction">{isEn ? "Reaction (optional)" : "Reaksi (opsional)"}</label>
                      <input id="dReaction" type="text" value={reaction} onChange={(e) => setReaction(e.target.value)} className="control" />
                    </div>
                  </div>
                )}

                {activeSection === "conditions" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dCondition">{isEn ? "Condition" : "Kondisi"}</label>
                      <input id="dCondition" type="text" required value={conditionName} onChange={(e) => setConditionName(e.target.value)} className="control" />
                    </div>
                    <div className="field">
                      <label htmlFor="dCondStatus">{isEn ? "Status" : "Status"}</label>
                      <select id="dCondStatus" value={condStatus} onChange={(e) => setCondStatus(e.target.value)} className="control">
                        <option value="active">{isEn ? "Active" : "Aktif"}</option>
                        <option value="resolved">{isEn ? "Resolved" : "Selesai"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="dRecNotes">{isEn ? "Additional notes (optional)" : "Catatan tambahan (opsional)"}</label>
                  <textarea id="dRecNotes" rows={2} value={recNotes} onChange={(e) => setRecNotes(e.target.value)} className="control" />
                </div>

                <button type="submit" disabled={savingRecord} className="btn btn-primary">
                  {savingRecord ? (isEn ? "Saving..." : "Menyimpan...") : isEn ? "Save entry" : "Simpan catatan"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">{isEn ? "Saved entries" : "Daftar tersimpan"}</h2>
              {loadingRecords ? (
                <p className="muted">{isEn ? "Loading data..." : "Memuat data..."}</p>
              ) : records.length === 0 ? (
                <div className="empty-box">{isEn ? "No entries yet." : "Belum ada catatan pada bagian ini."}</div>
              ) : (
                <div className="visit-list">
                  {records.map((item) => {
                    const titleText =
                      activeSection === "medications"
                        ? item.medication_name
                        : activeSection === "allergies"
                        ? item.allergen_name
                        : item.condition_name;
                    const badgeText = activeSection === "allergies" ? item.severity : item.status;

                    return (
                      <div key={item.id} className="visit-row">
                        <div>
                          <div className="visit-title">{titleText}</div>
                          {item.notes && <div className="visit-meta">{item.notes}</div>}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span className="badge">{badgeText}</span>
                          {activeSection === "medications" && (
                            <button
                              type="button"
                              onClick={() => toggleTaken(item.id)}
                              className={takenMap[item.id] ? "btn btn-primary" : "btn btn-secondary"}
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {takenMap[item.id]
                                ? isEn
                                  ? "Taken"
                                  : "Sudah diminum"
                                : isEn
                                ? "Not taken"
                                : "Belum diminum"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ ...item, kind: activeSection, label: titleText })}
                            className="btn btn-danger"
                            style={{ padding: "6px 12px", fontSize: "13px" }}
                          >
                            {isEn ? "Delete" : "Hapus"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={isEn ? "Delete this item?" : "Hapus catatan ini?"}
        message={
          isEn
            ? `"${deleteTarget?.label || ""}" will be permanently deleted.`
            : `Catatan "${deleteTarget?.label || ""}" akan dihapus permanen.`
        }
        confirmLabel={isEn ? "Delete" : "Hapus"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        busy={busyDelete}
        onConfirm={confirmDeleteItem}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={deleteAccountConfirmOpen}
        title={isEn ? "Are you sure you want to delete your account?" : "Apakah benar-benar ingin menghapus akun?"}
        message={
          isEn
            ? "All records, documents, medications, and allergies will be permanently deleted."
            : "Semua catatan, dokumen, obat, dan alergi akan dihapus permanen. Tindakan ini tidak dapat dibatalkan."
        }
        confirmLabel={isEn ? "Yes, continue" : "Ya, lanjutkan"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        onConfirm={handleConfirmDeleteAccountChoice}
        onCancel={() => setDeleteAccountConfirmOpen(false)}
      />

      <PasswordConfirmModal
        open={deleteAccountPasswordOpen}
        title={isEn ? "Verify password" : "Verifikasi kata sandi"}
        message={
          isEn
            ? "Enter your account password to permanently delete your account."
            : "Masukkan kata sandi akun Anda untuk menghapus akun secara permanen."
        }
        passwordLabel={isEn ? "Password" : "Kata sandi"}
        passwordPlaceholder={isEn ? "Enter your password" : "Masukkan kata sandi Anda"}
        confirmLabel={isEn ? "Delete Account" : "Hapus Akun"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        busy={busyDelete}
        errorText={deleteAccountError}
        onConfirm={handleVerifyPasswordAndDeleteAccount}
        onCancel={() => {
          setDeleteAccountPasswordOpen(false);
          setDeleteAccountError("");
        }}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        profileName={profileName}
        phoneNumber={phoneNumber}
        email={user?.email || ""}
        onSaveProfile={handleSaveProfile}
        onChangeEmail={handleChangeEmail}
        onChangePassword={handleChangePassword}
        onLogout={handleLogout}
        onDeleteAccount={() => {
          setSettingsOpen(false);
          setDeleteAccountConfirmOpen(true);
        }}
        theme={theme}
        onChangeTheme={handleChangeTheme}
        lang={lang}
        onChangeLang={handleChangeLang}
      />
    </div>
  );
}