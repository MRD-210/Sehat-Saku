"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import {
  loadAndMigrateUserProfile,
  saveProfileFields,
  uploadProfileAvatar,
  removeProfileAvatar,
  saveMedicationPreferences,
} from "../../services/profile-service";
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
import SmartAlert from "../../components/SmartAlert";
import ToastPopup from "../../components/ToastPopup";
import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import AccountModals from "../../components/dashboard/AccountModals";
import SettingsPanel from "../../components/dashboard/SettingsPanel";

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTimeGreeting(lang = "id", date = new Date()) {
  const hour = date.getHours();
  if (lang === "en") {
    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";
    if (hour >= 17 && hour < 21) return "Good evening";
    return "Good night";
  }
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function formatSubmitTime(isoOrDate, lang = "id") {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString(lang === "en" ? "en-US" : "id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatEmergencyLabel(value, isEnglish) {
  const normalized = String(value || "unknown").trim().toLowerCase();
  const map = {
    mild: isEnglish ? "Mild" : "Ringan",
    moderate: isEnglish ? "Moderate" : "Sedang",
    severe: isEnglish ? "Severe" : "Berat",
    taking: isEnglish ? "In use" : "Sedang digunakan",
    stopped: isEnglish ? "Stopped" : "Dihentikan",
    active: isEnglish ? "Active" : "Aktif",
    resolved: isEnglish ? "Resolved" : "Selesai",
    unknown: isEnglish ? "Unknown" : "Tidak diketahui",
  };
  return map[normalized] || (isEnglish ? "Unknown" : "Tidak diketahui");
}

function SectionIcon({ name }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    style: { flexShrink: 0 },
  };

  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case "history":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case "documents":
      return (
        <svg {...props}>
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "medications":
      return (
        <svg {...props}>
          <rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)" />
          <line x1="9.5" y1="9.5" x2="14.5" y2="14.5" />
        </svg>
      );
    case "allergies":
      return (
        <svg {...props}>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "conditions":
      return (
        <svg {...props}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      );
    case "vitals":
      return (
        <svg {...props}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case "emergency":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <line x1="12" y1="8" x2="12" y2="14" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    default:
      return null;
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);
  const [toast, setToast] = useState(null);
  const [user, setUser] = useState(null);

  // Profil, panggilan & foto profil
  const [profileName, setProfileName] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameInput, setNicknameInput] = useState("");
  const [nicknamePopupOpen, setNicknamePopupOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPath, setAvatarPath] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nowClock, setNowClock] = useState(() => new Date());

  // Sidebar & menu profil
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null);
  const [viewProfileOpen, setViewProfileOpen] = useState(false);

  // Navigasi: home | history | documents | medications | allergies | conditions | vitals | emergency | settings
  const [activeSection, setActiveSection] = useState("home");

  // Support deep links from the legacy /dashboard/documents and /dashboard/records routes.
  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section");
    const validSections = [
      "home",
      "history",
      "documents",
      "medications",
      "allergies",
      "conditions",
      "vitals",
      "emergency",
      "settings",
    ];

    if (validSections.includes(requestedSection)) {
      setActiveSection(requestedSection);
    }
  }, []);

  const [settingsTab, setSettingsTab] = useState("account");

  // Form pengaturan akun di tab Account
  const [initialAccountSnapshot, setInitialAccountSnapshot] = useState({
    fullName: "",
    nickname: "",
    phone: "",
    email: "",
  });
  const [editFullName, setEditFullName] = useState("");
  const [editNickname, setEditNickname] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailInputValue, setEmailInputValue] = useState("");
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  // Popup Confirm Password saat mengganti email / password
  const [passwordPopupOpen, setPasswordPopupOpen] = useState(false);
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [passwordPopupError, setPasswordPopupError] = useState("");
  const [pendingSecurityAction, setPendingSecurityAction] = useState(null);

  // Riwayat Kesehatan
  const [allVisits, setAllVisits] = useState([]);
  const [followUpMap, setFollowUpMap] = useState({});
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
  const [editingVisitId, setEditingVisitId] = useState(null);
  const [editVisitDate, setEditVisitDate] = useState("");
  const [editVisitType, setEditVisitType] = useState("Visit");
  const [editVisitReason, setEditVisitReason] = useState("");
  const [editVisitFacility, setEditVisitFacility] = useState("");
  const [editVisitSummary, setEditVisitSummary] = useState("");
  const [editVisitFollowUp, setEditVisitFollowUp] = useState("");

  // Obat / Alergi / Kondisi
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);
  const [takenMap, setTakenMap] = useState({});
  const [medReminderMap, setMedReminderMap] = useState({});
  const [medName, setMedName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("");
  const [reminderTime, setReminderTime] = useState("08:00");
  const [medStatus, setMedStatus] = useState("unknown");
  const [allergenName, setAllergenName] = useState("");
  const [reaction, setReaction] = useState("");
  const [severity, setSeverity] = useState("unknown");
  const [conditionName, setConditionName] = useState("");
  const [condStatus, setCondStatus] = useState("unknown");
  const [recNotes, setRecNotes] = useState("");

  // Edit Obat / Alergi / Kondisi
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [editTitleValue, setEditTitleValue] = useState("");
  const [editStatusOrSeverity, setEditStatusOrSeverity] = useState("unknown");
  const [editNotesValue, setEditNotesValue] = useState("");
  const [editReminderValue, setEditReminderValue] = useState("08:00");
  const [editDosageValue, setEditDosageValue] = useState("");
  const [editFrequencyValue, setEditFrequencyValue] = useState("");
  const [editReactionValue, setEditReactionValue] = useState("");

  // Dokumen
  const [docs, setDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docSearch, setDocSearch] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("ALL");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState(null);
  const [docVisitId, setDocVisitId] = useState("");

  // Tanda Vital Mandiri + Edit
  const [vitals, setVitals] = useState([]);
  const [vitalDate, setVitalDate] = useState(getLocalDateString());
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [temperatureC, setTemperatureC] = useState("");
  const [vitalNote, setVitalNote] = useState("");
  const [editingVitalId, setEditingVitalId] = useState(null);
  const [editVitalDate, setEditVitalDate] = useState("");
  const [editSystolic, setEditSystolic] = useState("");
  const [editDiastolic, setEditDiastolic] = useState("");
  const [editHeartRate, setEditHeartRate] = useState("");
  const [editWeightKg, setEditWeightKg] = useState("");
  const [editTemperatureC, setEditTemperatureC] = useState("");
  const [editVitalNote, setEditVitalNote] = useState("");

  // Ringkasan Darurat
  const [bloodType, setBloodType] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [emergencyNotes, setEmergencyNotes] = useState("");
  const [summaryAllergies, setSummaryAllergies] = useState([]);
  const [summaryMeds, setSummaryMeds] = useState([]);
  const [summaryConditions, setSummaryConditions] = useState([]);

  // Preferensi tema & bahasa
  const [theme, setTheme] = useState("light");
  const [lang, setLang] = useState("id");

  // Pop-up hapus & hapus akun 2 tahap
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteAccountConfirmOpen, setDeleteAccountConfirmOpen] = useState(false);
  const [deleteAccountPasswordOpen, setDeleteAccountPasswordOpen] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState("");
  const [busyDelete, setBusyDelete] = useState(false);

  // Form tambah catatan kunjungan
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [visitDate, setVisitDate] = useState(getLocalDateString());
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
  const [facilityName, setFacilityName] = useState("");
  const [visitType, setVisitType] = useState("Visit");
  const [reason, setReason] = useState("");
  const [summary, setSummary] = useState("");

  const isEn = lang === "en";
  const pageSize = 5;

  useEffect(() => {
    if (!user?.id || typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const currentTime = `${String(nowClock.getHours()).padStart(2, "0")}:${String(
      nowClock.getMinutes()
    ).padStart(2, "0")}`;
    const today = getLocalDateString(nowClock);

    for (const medication of summaryMeds) {
      const reminder = medReminderMap[medication.id];
      if (!reminder || reminder !== currentTime || medication.status === "stopped") continue;

      const notifiedKey = `ss-med-notified-${user.id}-${medication.id}`;
      if (localStorage.getItem(notifiedKey) === today) continue;

      localStorage.setItem(notifiedKey, today);
      try {
        new Notification("Pengingat obat Sehat Saku", {
          body: "Periksa jadwal obat yang Anda catat di aplikasi Sehat Saku.",
          tag: `sehat-saku-med-${medication.id}-${today}`,
        });
      } catch {
        // Browser notification is optional; the reminder remains visible in the dashboard.
      }
    }
  }, [nowClock, user, summaryMeds, medReminderMap]);

  async function handleEnableMedicationNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast(
        isEn
          ? "This browser does not support notifications."
          : "Browser ini tidak mendukung notifikasi.",
        "error"
      );
      return;
    }

    if (Notification.permission === "granted") {
      showToast(isEn ? "Browser notifications are already enabled." : "Notifikasi browser sudah aktif.");
      return;
    }

    let permission = "denied";
    try {
      permission = await Notification.requestPermission();
    } catch {
      permission = "denied";
    }
    if (permission === "granted") {
      setNowClock(new Date());
      showToast(
        isEn
          ? "Medication reminders are enabled while this app is open."
          : "Pengingat obat aktif selama aplikasi terbuka."
      );
    } else {
      showToast(
        isEn
          ? "Notification permission was not granted. You can still see reminder times in the dashboard."
          : "Izin notifikasi belum diberikan. Jadwal tetap dapat dilihat di dashboard.",
        "error"
      );
    }
  }

  function showToast(message, type = "info") {
    setToast({ message, type, id: Date.now() });
  }

  useEffect(() => {
    const savedTheme = localStorage.getItem("ss-theme") || "light";
    const savedLang = localStorage.getItem("ss-lang") || "id";
    setTheme(savedTheme);
    setLang(savedLang);
    if (savedTheme === "system") {
      const prefersDark =
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
    } else {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }

    const timer = setInterval(() => {
      setNowClock(new Date());
    }, 60000);

    function handleLangEvent(e) {
      if (e?.detail === "en" || e?.detail === "id") {
        setLang(e.detail);
      }
    }
    window.addEventListener("ss-lang-change", handleLangEvent);

    return () => {
      clearInterval(timer);
      window.removeEventListener("ss-lang-change", handleLangEvent);
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    const hideLangToggle = () => {
      const candidates = document.querySelectorAll("button, a, span, div");
      candidates.forEach((el) => {
        if (el.children.length === 0) {
          const txt = (el.textContent || "").trim();
          if (txt === "ID / EN (ID)" || txt === "ID / EN (EN)" || txt === "ID / EN") {
            const target = el.closest("button") || el;
            target.style.display = "none";
          }
        }
      });
    };
    hideLangToggle();
    const observer = new MutationObserver(hideLangToggle);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [loading, activeSection]);

  // Tambahkan blur whitespace ke modal/popup eksternal (seperti ConfirmModal) kecuali popup profil
  useEffect(() => {
    const applyModalBlur = () => {
      const dialogs = document.querySelectorAll('[role="dialog"]');
      dialogs.forEach((dialog) => {
        if (dialog.dataset.customBlurred === "1") return;
        const style = dialog.style;
        if (!style.backdropFilter) {
          style.backdropFilter = "blur(6px)";
          style.webkitBackdropFilter = "blur(6px)";
        }
        if (!style.backgroundColor || style.backgroundColor === "transparent") {
          style.backgroundColor = "rgba(15, 23, 42, 0.25)";
        }
      });
    };
    applyModalBlur();
    const observer = new MutationObserver(applyModalBlur);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [loading, activeSection, deleteTarget, deleteAccountConfirmOpen, deleteAccountPasswordOpen]);

  async function applyTheme(nextTheme, shouldPersist = true) {
    if (!["light", "dark", "system"].includes(nextTheme)) return;
    setTheme(nextTheme);
    localStorage.setItem("ss-theme", nextTheme);
    const prefersDark =
      nextTheme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute(
      "data-theme",
      nextTheme === "system" ? (prefersDark ? "dark" : "light") : nextTheme
    );

    if (shouldPersist && user?.id) {
      const { error } = await saveProfileFields(user.id, { theme: nextTheme });
      if (error) {
        showToast(
          isEn ? "Theme could not be synced to your account." : "Tema belum tersinkronisasi ke akun.",
          "error"
        );
        return;
      }
    }
    showToast(
      nextTheme === "dark"
        ? isEn
          ? "Dark theme enabled."
          : "Tema gelap aktif."
        : nextTheme === "system"
        ? isEn
          ? "System theme enabled."
          : "Tema sistem aktif."
        : isEn
        ? "Light theme enabled."
        : "Tema terang aktif."
    );
  }

  async function handleChangeLang(next) {
    if (!["id", "en"].includes(next)) return;
    setLang(next);
    localStorage.setItem("ss-lang", next);
    window.dispatchEvent(new CustomEvent("ss-lang-change", { detail: next }));
    if (user?.id) {
      const { error } = await saveProfileFields(user.id, { language: next });
      if (error) {
        showToast(
          next === "en"
            ? "Language could not be synced to your account."
            : "Bahasa belum tersinkronisasi ke akun.",
          "error"
        );
        return;
      }
    }
    showToast(next === "en" ? "Language set to English." : "Bahasa diubah ke Indonesia.");
  }

  async function persistMedicationPreferenceState(nextReminders, nextTaken) {
    if (!user?.id) return { error: new Error("Sesi pengguna tidak tersedia.") };
    localStorage.setItem(`ss-med-reminders-${user.id}`, JSON.stringify(nextReminders));
    localStorage.setItem(`ss-med-taken-${user.id}`, JSON.stringify(nextTaken));
    return saveMedicationPreferences(user.id, {
      reminders: nextReminders,
      taken: nextTaken,
    });
  }

  async function loadEmergencyAndSummaryData(uid) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("blood_type, emergency_contact_name, emergency_contact_phone, emergency_notes")
      .eq("id", uid)
      .maybeSingle();

    if (profileError) {
      setErrorInfo({
        message: isEn ? "Emergency information could not be loaded." : "Informasi darurat gagal dimuat.",
        solution: isEn
          ? "Check your connection and profile database migration."
          : "Periksa koneksi dan migration tabel profil.",
        isSystemError: true,
      });
    } else {
      setBloodType(profile?.blood_type || "");
      setEmergencyContactName(profile?.emergency_contact_name || "");
      setEmergencyContactPhone(profile?.emergency_contact_phone || "");
      setEmergencyNotes(profile?.emergency_notes || "");
    }

    const [aRes, mRes, cRes] = await Promise.all([
      listRecordsByType("allergies", uid),
      listRecordsByType("medications", uid),
      listRecordsByType("conditions", uid),
    ]);
    if (aRes.error || mRes.error || cRes.error) {
      setErrorInfo({
        message: isEn
          ? "Some health summary data could not be loaded."
          : "Sebagian ringkasan kesehatan gagal dimuat.",
        solution:
          [aRes.error, mRes.error, cRes.error].find(Boolean)?.message ||
          (isEn
            ? "Check table access and RLS policies."
            : "Periksa akses tabel dan kebijakan RLS di Supabase."),
        isSystemError: true,
      });
    }
    setSummaryAllergies(aRes.data || []);
    setSummaryMeds(mRes.data || []);
    setSummaryConditions(cRes.data || []);
  }

  async function loadVitalsData(uid) {
    let localList = [];
    try {
      const saved = localStorage.getItem(`ss-vitals-${uid}`);
      localList = saved ? JSON.parse(saved) : [];
      if (!Array.isArray(localList)) localList = [];
    } catch {
      localList = [];
    }

    const { data, error } = await supabase
      .from("vital_signs")
      .select("*")
      .eq("user_id", uid)
      .order("recorded_date", { ascending: false });

    if (error) {
      setErrorInfo({
        message: isEn
          ? "Vital signs could not be loaded from the server."
          : "Tanda vital gagal dimuat dari server.",
        solution: isEn
          ? "Check that the vital_signs table and its RLS policies are installed."
          : "Pastikan tabel vital_signs dan kebijakan RLS sudah terpasang.",
        isSystemError: true,
      });
      setVitals(localList);
      return;
    }

    let serverRows = Array.isArray(data) ? data : [];

    // Import old browser-only vital records once the server table is available and empty.
    if (serverRows.length === 0 && localList.length > 0) {
      const legacyRows = localList.map((item) => ({
        user_id: uid,
        recorded_date: item.recorded_date || getLocalDateString(),
        submitted_at: item.submitted_at || item.created_at || new Date().toISOString(),
        systolic: item.systolic ?? null,
        diastolic: item.diastolic ?? null,
        heart_rate: item.heart_rate ?? null,
        weight_kg: item.weight_kg ?? null,
        temperature_c: item.temperature_c ?? null,
        notes: item.notes || null,
      }));
      const { data: migratedRows, error: migrationError } = await supabase
        .from("vital_signs")
        .insert(legacyRows)
        .select("*");

      if (migrationError) {
        setErrorInfo({
          message: isEn
            ? "Older vital records could not be transferred to your account."
            : "Tanda vital lama belum berhasil dipindahkan ke akun.",
          solution: isEn
            ? migrationError.message
            : "Periksa kolom dan kebijakan tabel vital_signs di Supabase.",
          isSystemError: true,
        });
        setVitals(localList);
        return;
      }
      serverRows = migratedRows || [];
    }

    const sortedRows = [...serverRows].sort((a, b) =>
      String(b.recorded_date || "").localeCompare(String(a.recorded_date || ""))
    );
    setVitals(sortedRows);
    localStorage.setItem(`ss-vitals-${uid}`, JSON.stringify(sortedRows));
  }

  async function loadDashboardData(currentUser) {
    setErrorInfo(null);

    const profileResult = await loadAndMigrateUserProfile(currentUser.id, currentUser);
    if (profileResult.error) {
      setErrorInfo({
        message: isEn
          ? "Account profile could not be synchronized."
          : "Profil akun belum berhasil disinkronkan.",
        solution:
          profileResult.error.message ||
          (isEn
            ? "Check your profile migration and Supabase permissions."
            : "Periksa migration profil dan izin Supabase."),
        isSystemError: true,
      });
    }

    const profile = profileResult.profile || {};
    const savedNick = (profile.nickname || "").trim();
    const savedPhone = profile.phone || "";
    setProfileName(
      profile.full_name || currentUser.user_metadata?.full_name || currentUser.email || ""
    );
    setNickname(savedNick);
    setNicknameInput(savedNick);
    setPhoneNumber(savedPhone);
    setAvatarPath(profile.avatar_path || null);
    setAvatarUrl(profileResult.avatarUrl || "");
    setBloodType(profile.blood_type || "");
    setEmergencyContactName(profile.emergency_contact_name || "");
    setEmergencyContactPhone(profile.emergency_contact_phone || "");
    setEmergencyNotes(profile.emergency_notes || "");

    const wasAsked = localStorage.getItem(`ss-nickname-asked-${currentUser.id}`) === "1";
    if (savedNick) {
      setNicknamePopupOpen(false);
      localStorage.setItem(`ss-nickname-asked-${currentUser.id}`, "1");
    } else if (!wasAsked) {
      setNicknamePopupOpen(true);
    }

    const nextTheme = ["light", "dark", "system"].includes(profile.theme) ? profile.theme : "light";
    const nextLanguage = ["id", "en"].includes(profile.language) ? profile.language : "id";
    setTheme(nextTheme);
    setLang(nextLanguage);
    localStorage.setItem("ss-theme", nextTheme);
    localStorage.setItem("ss-lang", nextLanguage);
    const prefersDark =
      nextTheme === "system" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute(
      "data-theme",
      nextTheme === "system" ? (prefersDark ? "dark" : "light") : nextTheme
    );

    const medicationPreferences = profile.medication_preferences || {};
    const nextReminders =
      medicationPreferences.reminders && typeof medicationPreferences.reminders === "object"
        ? medicationPreferences.reminders
        : {};
    const nextTaken =
      medicationPreferences.taken && typeof medicationPreferences.taken === "object"
        ? medicationPreferences.taken
        : {};
    setMedReminderMap(nextReminders);
    setTakenMap(nextTaken);
    localStorage.setItem(`ss-med-reminders-${currentUser.id}`, JSON.stringify(nextReminders));
    localStorage.setItem(`ss-med-taken-${currentUser.id}`, JSON.stringify(nextTaken));

    const legacyFollowUp = (() => {
      try {
        const raw = localStorage.getItem(`ss-followup-${currentUser.id}`);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    })();

    const [
      visitsRes,
      visitsCountRes,
      docsCountRes,
      medsCountRes,
      allergiesCountRes,
    ] = await Promise.all([
      supabase
        .from("medical_visits")
        .select("id, visit_date, follow_up_date, facility_name, visit_type, reason, summary, created_at")
        .eq("user_id", currentUser.id)
        .order("visit_date", { ascending: false }),
      supabase.from("medical_visits").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("documents").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("medications").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
      supabase.from("allergies").select("id", { count: "exact", head: true }).eq("user_id", currentUser.id),
    ]);

    if (visitsRes.error) {
      setErrorInfo({
        message: isEn ? "Failed to load health records." : "Gagal memuat catatan kesehatan.",
        solution:
          visitsRes.error.message ||
          (isEn ? "Reload the page and try again." : "Muat ulang halaman lalu coba lagi."),
        isSystemError: true,
      });
      setAllVisits([]);
      setFollowUpMap({});
    } else {
      const visitRows = visitsRes.data || [];
      const followUpEntries = [];
      for (const visit of visitRows) {
        let followUpDate = visit.follow_up_date || null;
        if (!followUpDate && legacyFollowUp[visit.id]) {
          const { error: followUpError } = await supabase
            .from("medical_visits")
            .update({ follow_up_date: legacyFollowUp[visit.id] })
            .eq("id", visit.id)
            .eq("user_id", currentUser.id);
          if (!followUpError) followUpDate = legacyFollowUp[visit.id];
        }
        if (followUpDate) followUpEntries.push([visit.id, followUpDate]);
      }
      const followUpRecord = Object.fromEntries(followUpEntries);
      setFollowUpMap(followUpRecord);
      setAllVisits(
        visitRows.map((visit) => ({
          ...visit,
          follow_up_date: visit.follow_up_date || followUpRecord[visit.id] || null,
        }))
      );
      localStorage.removeItem(`ss-followup-${currentUser.id}`);
    }

    const resolvedName =
      profile.full_name || currentUser.user_metadata?.full_name || currentUser.email || "";
    const resolvedEmail = currentUser.email || profile.email || "";
    const pendingEmailStorageKey = `ss-pending-email-${currentUser.id}`;
    const storedPendingEmail = localStorage.getItem(pendingEmailStorageKey) || "";
    const emailChangeCompleted =
      storedPendingEmail &&
      storedPendingEmail.trim().toLowerCase() === resolvedEmail.trim().toLowerCase();

    if (emailChangeCompleted) {
      localStorage.removeItem(pendingEmailStorageKey);
      setPendingVerificationEmail("");
    } else {
      setPendingVerificationEmail(currentUser.new_email || storedPendingEmail);
    }

    setProfileName(resolvedName);
    setEditFullName(resolvedName);
    setEditNickname(savedNick);
    setEditPhone(savedPhone);
    setEditEmail(resolvedEmail);
    setEmailInputValue(resolvedEmail);
    setInitialAccountSnapshot({
      fullName: resolvedName,
      nickname: savedNick,
      phone: savedPhone,
      email: resolvedEmail,
    });

    setCounts({
      visits: visitsCountRes.count ?? 0,
      documents: docsCountRes.count ?? 0,
      medications: medsCountRes.count ?? 0,
      allergies: allergiesCountRes.count ?? 0,
    });

    if (visitsCountRes.error || docsCountRes.error || medsCountRes.error || allergiesCountRes.error) {
      setErrorInfo({
        message: isEn
          ? "Some dashboard totals could not be loaded."
          : "Sebagian jumlah ringkasan dashboard gagal dimuat.",
        solution: isEn
          ? "Check table access and RLS policies."
          : "Periksa akses tabel dan kebijakan RLS di Supabase.",
        isSystemError: true,
      });
    }

    await Promise.all([loadVitalsData(currentUser.id), loadEmergencyAndSummaryData(currentUser.id)]);
  }

  async function loadSectionData(section, uid) {
    if (!uid) return;
    setEditingRecordId(null);
    setEditingVitalId(null);
    if (section === "documents") {
      setLoadingDocs(true);
      const { data, error } = await listDocuments(uid);
      setLoadingDocs(false);
      if (error) {
        setErrorInfo({
          message: isEn ? "Documents could not be loaded." : "Dokumen gagal dimuat.",
          solution: error.message,
          isSystemError: true,
        });
      } else {
        setDocs(data || []);
      }
    } else if (
      section === "medications" ||
      section === "allergies" ||
      section === "conditions"
    ) {
      setLoadingRecords(true);
      const { data, error } = await listRecordsByType(section, uid);
      setLoadingRecords(false);
      if (error) {
        setErrorInfo({
          message: isEn ? "Entries could not be loaded." : "Catatan gagal dimuat.",
          solution: error.message,
          isSystemError: true,
        });
      } else {
        setRecords(data || []);
      }
    } else if (section === "vitals") {
      await loadVitalsData(uid);
    } else if (section === "emergency") {
      await loadEmergencyAndSummaryData(uid);
    } else if (section === "settings") {
      const currentMail = user?.email || "";
      setEditFullName(profileName || "");
      setEditNickname(nickname || "");
      setEditPhone(phoneNumber || "");
      setEditEmail(currentMail);
      setEmailInputValue(currentMail);
      setInitialAccountSnapshot({
        fullName: profileName || "",
        nickname: nickname || "",
        phone: phoneNumber || "",
        email: currentMail,
      });
      setNewPassword("");
      setConfirmPassword("");
      setAccountMessage("");
    }
  }

  useEffect(() => {
    let active = true;

    async function syncLatestAuthEmail() {
      if (!supabase) return;
      const { data: userData } = await supabase.auth.getUser();
      if (!active || !userData?.user) return;

      const freshUser = userData.user;
      setUser(freshUser);

      const syncedProfile = await loadAndMigrateUserProfile(freshUser.id, freshUser);
      if (!active) return;

      const latestEmail = freshUser.email || syncedProfile?.profile?.email || "";
      const pendingKey = `ss-pending-email-${freshUser.id}`;
      const pendingEmail = localStorage.getItem(pendingKey) || "";
      const confirmedEmail = latestEmail.trim().toLowerCase();

      setEditEmail(latestEmail);
      setEmailInputValue(latestEmail);
      setInitialAccountSnapshot((previous) => ({
        ...previous,
        email: latestEmail,
      }));

      if (pendingEmail && pendingEmail.trim().toLowerCase() === confirmedEmail) {
        localStorage.removeItem(pendingKey);
        setPendingVerificationEmail("");
        setAccountMessage(
          isEn
            ? "Your email address has been updated."
            : "Alamat email akun berhasil diperbarui."
        );
      } else {
        setPendingVerificationEmail(freshUser.new_email || pendingEmail);
      }
    }

    const { data: authListener } =
      supabase?.auth.onAuthStateChange((event, session) => {
        if (!active || !session?.user) return;
        if (event !== "USER_UPDATED" && event !== "SIGNED_IN" && event !== "TOKEN_REFRESHED") {
          return;
        }
        syncLatestAuthEmail();
      }) || { subscription: null };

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
      const { data: sessionData } = await supabase.auth.getSession();
      if (!active) return;
      const sessionUser = sessionData?.session?.user;
      if (!sessionUser) {
        router.replace("/login");
        return;
      }

      const { data: freshUserData, error: freshUserError } = await supabase.auth.getUser();
      if (!active) return;
      const currentAuthUser = freshUserData?.user || sessionUser;

      if (freshUserError) {
        console.warn("Could not refresh the authenticated user:", freshUserError.message);
      }

      setUser(currentAuthUser);
      await loadDashboardData(currentAuthUser);

      const requestedSection = new URLSearchParams(window.location.search).get("section");
      const allowedSections = [
        "home",
        "history",
        "documents",
        "medications",
        "allergies",
        "conditions",
        "vitals",
        "emergency",
        "settings",
      ];
      if (requestedSection && allowedSections.includes(requestedSection)) {
        setActiveSection(requestedSection);
        await loadSectionData(requestedSection, currentAuthUser.id);
      }

      if (active) setLoading(false);
    }
    init();
    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [router]);

  const hasAccountDataChanges = useMemo(() => {
    return (
      editFullName.trim() !== initialAccountSnapshot.fullName.trim() ||
      editNickname.trim() !== initialAccountSnapshot.nickname.trim() ||
      editPhone.trim() !== initialAccountSnapshot.phone.trim()
    );
  }, [editFullName, editNickname, editPhone, initialAccountSnapshot]);

  function openViewProfileModal() {
    setProfileMenuOpen(false);
    setHoveredMenuItem(null);
    setViewProfileOpen(true);
  }

  function openSettingsSection(tab = "account") {
    const currentMail = user?.email || "";
    setProfileMenuOpen(false);
    setHoveredMenuItem(null);
    setSettingsTab(tab);
    setActiveSection("settings");
    setSelectedVisit(null);
    setErrorInfo(null);
    setEditFullName(profileName || "");
    setEditNickname(nickname || "");
    setEditPhone(phoneNumber || "");
    setEditEmail(currentMail);
    setEmailInputValue(currentMail);
    setInitialAccountSnapshot({
      fullName: profileName || "",
      nickname: nickname || "",
      phone: phoneNumber || "",
      email: currentMail,
    });
    setNewPassword("");
    setConfirmPassword("");
    setAccountMessage("");
  }

  async function handleSaveNicknamePopup(e) {
    e.preventDefault();
    if (!user) return;
    const cleaned = nicknameInput.trim();
    if (!cleaned) return;

    setSavingAccount(true);
    const { error } = await saveProfileFields(user.id, { nickname: cleaned });
    setSavingAccount(false);

    if (error) {
      setAccountMessage(
        isEn
          ? "Nickname could not be saved to your account."
          : "Nama panggilan belum berhasil disimpan ke akun."
      );
      return;
    }

    setNickname(cleaned);
    setEditNickname(cleaned);
    setInitialAccountSnapshot((prev) => ({ ...prev, nickname: cleaned }));
    setNicknamePopupOpen(false);
    localStorage.setItem(`ss-nickname-${user.id}`, cleaned);
    localStorage.setItem(`ss-nickname-asked-${user.id}`, "1");
    showToast(isEn ? `Nickname "${cleaned}" saved.` : `Nama panggilan "${cleaned}" disimpan.`);
  }

  function handleCloseNicknamePopup() {
    if (!user) return;
    setNicknamePopupOpen(false);
    localStorage.setItem(`ss-nickname-asked-${user.id}`, "1");
  }

  async function handleAvatarUpload(e) {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setSavingAccount(true);
    setAccountMessage("");
    const uploaded = await uploadProfileAvatar(user.id, file);
    setSavingAccount(false);

    if (uploaded.error || !uploaded.signedUrl) {
      setAccountMessage(
        uploaded.error?.message ||
          (isEn ? "Profile photo could not be saved." : "Foto profil belum berhasil disimpan.")
      );
      return;
    }

    const oldPath = avatarPath;
    setAvatarPath(uploaded.path);
    setAvatarUrl(uploaded.signedUrl);
    localStorage.removeItem(`ss-avatar-${user.id}`);

    if (oldPath && oldPath !== uploaded.path) {
      const { error: removeError } = await supabase.storage
        .from("profile-avatars")
        .remove([oldPath]);
      if (removeError) {
        showToast(
          isEn
            ? "Photo updated; the old file could not be removed."
            : "Foto diperbarui, tetapi berkas lama belum dapat dihapus.",
          "error"
        );
        return;
      }
    }
    showToast(isEn ? "Profile photo updated." : "Foto profil diperbarui.");
  }

  async function handleRemoveAvatar() {
    if (!user) return;
    setSavingAccount(true);
    const { error } = await removeProfileAvatar(user.id, avatarPath);
    setSavingAccount(false);

    if (error) {
      setAccountMessage(
        error.message ||
          (isEn ? "Profile photo could not be removed." : "Foto profil belum berhasil dihapus.")
      );
      return;
    }

    setAvatarPath(null);
    setAvatarUrl("");
    localStorage.removeItem(`ss-avatar-${user.id}`);
    showToast(isEn ? "Profile photo removed." : "Foto profil dihapus.");
  }

  async function handleSaveAccountData(e) {
    e.preventDefault();
    if (!user || !supabase || !hasAccountDataChanges) return;

    const trimmedName = editFullName.trim();
    const trimmedNick = editNickname.trim();
    const trimmedPhone = editPhone.trim();

    if (!trimmedName) {
      setAccountMessage(isEn ? "Full name cannot be empty." : "Nama lengkap tidak boleh kosong.");
      return;
    }

    setSavingAccount(true);
    setAccountMessage("");

    const { error: profErr } = await saveProfileFields(user.id, {
      full_name: trimmedName,
      nickname: trimmedNick,
      phone: trimmedPhone || null,
    });

    setSavingAccount(false);

    if (profErr) {
      setAccountMessage(
        profErr.message || (isEn ? "Failed to update profile." : "Gagal memperbarui profil.")
      );
      return;
    }

    setProfileName(trimmedName);
    setNickname(trimmedNick);
    setNicknameInput(trimmedNick);
    setPhoneNumber(trimmedPhone);
    localStorage.setItem(`ss-nickname-${user.id}`, trimmedNick);
    localStorage.setItem(`ss-nickname-asked-${user.id}`, "1");
    localStorage.setItem(`ss-phone-${user.id}`, trimmedPhone);

    setInitialAccountSnapshot((prev) => ({
      ...prev,
      fullName: trimmedName,
      nickname: trimmedNick,
      phone: trimmedPhone,
    }));

    showToast(isEn ? "Changes saved." : "Perubahan disimpan.");
  }

  function handleOpenEmailModal() {
    setAccountMessage("");
    setEmailInputValue(emailInputValue || editEmail || user?.email || "");
    setEmailModalOpen(true);
  }

  function handleSubmitEmailModal(e) {
    e.preventDefault();
    if (!user) return;
    const nextEmail = emailInputValue.trim().toLowerCase();
    if (!nextEmail) return;
    if (nextEmail === (user.email || "").trim().toLowerCase()) {
      setEmailModalOpen(false);
      return;
    }
    setEmailModalOpen(false);
    setPendingSecurityAction({ type: "email", email: nextEmail });
    setConfirmPasswordInput("");
    setPasswordPopupError("");
    setPasswordPopupOpen(true);
  }

  function handleOpenPasswordModal() {
    setAccountMessage("");
    setPasswordModalOpen(true);
  }

  function handleSubmitPasswordModal(e) {
    e.preventDefault();
    if (!newPassword.trim()) {
      setAccountMessage(isEn ? "New password is required." : "Kata sandi baru wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setAccountMessage(
        isEn ? "Password must be at least 8 characters." : "Kata sandi minimal 8 karakter."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setAccountMessage(
        isEn ? "Password confirmation does not match." : "Konfirmasi kata sandi tidak cocok."
      );
      return;
    }
    setPasswordModalOpen(false);
    setPendingSecurityAction({ type: "password", password: newPassword });
    setConfirmPasswordInput("");
    setPasswordPopupError("");
    setPasswordPopupOpen(true);
  }

  function handleBackFromPasswordPopup() {
    const actionType = pendingSecurityAction?.type;
    setPasswordPopupOpen(false);
    setPasswordPopupError("");
    setConfirmPasswordInput("");

    if (actionType === "email") {
      if (pendingSecurityAction?.email) {
        setEmailInputValue(pendingSecurityAction.email);
      }
      setEmailModalOpen(true);
    } else if (actionType === "password") {
      setPasswordModalOpen(true);
    }
  }

  async function handleConfirmPasswordPopupSubmit(e) {
    e.preventDefault();
    if (!user || !supabase || !pendingSecurityAction) return;

    if (!confirmPasswordInput.trim()) {
      setPasswordPopupError(
        isEn ? "Please enter your current password." : "Masukkan kata sandi saat ini terlebih dahulu."
      );
      return;
    }

    setSavingAccount(true);
    setPasswordPopupError("");

    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: confirmPasswordInput,
    });

    if (verifyErr) {
      setSavingAccount(false);
      setPasswordPopupError(
        isEn ? "Current password is incorrect." : "Kata sandi saat ini salah. Silakan coba lagi."
      );
      return;
    }

    if (pendingSecurityAction.type === "email") {
      const targetEmail = pendingSecurityAction.email;
      const emailRedirectTo = `${window.location.origin}/dashboard?section=settings&emailChanged=1`;
      const { error: emailErr } = await supabase.auth.updateUser(
        { email: targetEmail },
        { emailRedirectTo }
      );
      setSavingAccount(false);

      if (emailErr) {
        setPasswordPopupError(emailErr.message);
        return;
      }

      localStorage.setItem(`ss-pending-email-${user.id}`, targetEmail);
      setPendingVerificationEmail(targetEmail);
      setPasswordPopupOpen(false);
      setConfirmPasswordInput("");
      setPendingSecurityAction(null);
      showToast(
        isEn
          ? `Verification instructions were sent for ${targetEmail}. Your account email will change after confirmation is complete.`
          : `Instruksi verifikasi dikirim untuk ${targetEmail}. Email akun akan berubah setelah seluruh konfirmasi selesai.`
      );
      return;
    }

    if (pendingSecurityAction.type === "password") {
      const nextPass = pendingSecurityAction.password;
      const { error: passErr } = await supabase.auth.updateUser({ password: nextPass });
      setSavingAccount(false);

      if (passErr) {
        setPasswordPopupError(passErr.message);
        return;
      }

      setNewPassword("");
      setConfirmPassword("");
      setPasswordPopupOpen(false);
      setConfirmPasswordInput("");
      setPendingSecurityAction(null);
      showToast(isEn ? "Password updated." : "Kata sandi diperbarui.");
    }
  }

  function handleSelectSection(section) {
    setActiveSection(section);
    setSelectedVisit(null);
    setErrorInfo(null);
    setProfileMenuOpen(false);
    setHoveredMenuItem(null);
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

    const { data: inserted, error } = await supabase
      .from("medical_visits")
      .insert({
        user_id: user.id,
        visit_date: visitDate || getLocalDateString(),
        follow_up_date: nextFollowUpDate || null,
        facility_name: facilityName.trim() || null,
        visit_type: visitType,
        reason: reason.trim(),
        summary: summary.trim() || null,
      })
      .select("id")
      .maybeSingle();

    setSaving(false);

    if (error) {
      setErrorInfo({
        message: isEn ? "Record could not be saved." : "Catatan belum berhasil disimpan.",
        solution: isEn ? "Try again in a moment." : "Coba kembali beberapa saat lagi.",
        isSystemError: true,
      });
      return;
    }

    if (nextFollowUpDate && inserted?.id) {
      setFollowUpMap((prev) => ({ ...prev, [inserted.id]: nextFollowUpDate }));
    }

    setFacilityName("");
    setReason("");
    setSummary("");
    setNextFollowUpDate("");
    setShowForm(false);
    showToast(isEn ? "Health record saved." : "Catatan kesehatan tersimpan.");
    await loadDashboardData(user);
  }

  function startEditVisit(item) {
    if (!item) return;
    setEditingVisitId(item.id);
    setEditVisitDate(item.visit_date || getLocalDateString());
    setEditVisitType(item.visit_type || "Visit");
    setEditVisitReason(item.reason || "");
    setEditVisitFacility(item.facility_name || "");
    setEditVisitSummary(item.summary || "");
    setEditVisitFollowUp(item.follow_up_date || followUpMap[item.id] || "");
  }

  async function handleSaveEditedVisit(e) {
    e.preventDefault();
    if (!user || !supabase || !selectedVisit || editingVisitId !== selectedVisit.id) return;
    if (!editVisitReason.trim()) {
      setErrorInfo({
        message: isEn ? "Record title is required." : "Judul catatan wajib diisi.",
        solution: isEn
          ? "Enter a title before saving."
          : "Masukkan judul catatan sebelum menyimpan.",
        isSystemError: false,
      });
      return;
    }

    const updatedFields = {
      visit_date: editVisitDate || getLocalDateString(),
      visit_type: editVisitType,
      reason: editVisitReason.trim(),
      facility_name: editVisitFacility.trim() || null,
      summary: editVisitSummary.trim() || null,
      follow_up_date: editVisitFollowUp || null,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);
    const { error } = await supabase
      .from("medical_visits")
      .update(updatedFields)
      .eq("id", selectedVisit.id)
      .eq("user_id", user.id);
    setSaving(false);

    if (error) {
      setErrorInfo({
        message: isEn
          ? "Health record could not be updated."
          : "Catatan kesehatan belum berhasil diperbarui.",
        solution: error.message,
        isSystemError: true,
      });
      return;
    }

    const updatedVisit = { ...selectedVisit, ...updatedFields };
    setSelectedVisit(updatedVisit);
    setAllVisits((prev) =>
      prev.map((visit) => (visit.id === updatedVisit.id ? updatedVisit : visit))
    );
    setFollowUpMap((prev) => {
      const next = { ...prev };
      if (updatedFields.follow_up_date) next[updatedVisit.id] = updatedFields.follow_up_date;
      else delete next[updatedVisit.id];
      return next;
    });
    setEditingVisitId(null);
    showToast(isEn ? "Health record updated." : "Catatan kesehatan diperbarui.");
  }

  async function handleCreateRecord(e) {
    e.preventDefault();
    if (!user) return;
    setSavingRecord(true);
    setErrorInfo(null);

    let payload = null;
    if (activeSection === "medications") {
      const detailParts = [
        dosage.trim() ? `${isEn ? "Dose" : "Dosis"}: ${dosage.trim()}` : "",
        frequency.trim() ? `${isEn ? "Schedule" : "Jadwal"}: ${frequency.trim()}` : "",
        reminderTime ? `${isEn ? "Reminder" : "Pengingat"}: ${reminderTime}` : "",
        recNotes.trim(),
      ].filter(Boolean);

      payload = {
        medication_name: medName.trim(),
        dosage: dosage.trim() || null,
        frequency: frequency.trim() || null,
        status: medStatus,
        notes: detailParts.join(" • ") || null,
      };
    } else if (activeSection === "allergies") {
      payload = {
        allergen_name: allergenName.trim(),
        reaction: reaction.trim() || null,
        severity,
        notes:
          [reaction.trim() ? `${isEn ? "Reaction" : "Reaksi"}: ${reaction.trim()}` : "", recNotes.trim()]
            .filter(Boolean)
            .join(" • ") || null,
      };
    } else {
      payload = {
        condition_name: conditionName.trim(),
        status: condStatus,
        notes: recNotes.trim() || null,
      };
    }

    const { data: created, error } = await createRecordByType(activeSection, user.id, payload);
    setSavingRecord(false);

    if (error) {
      setErrorInfo({
        message: isEn ? "Entry could not be saved." : "Catatan belum berhasil disimpan.",
        solution: isEn
          ? "Check your form fields and try again."
          : "Periksa kembali isian form lalu coba lagi.",
        isSystemError: true,
      });
      return;
    }

    if (activeSection === "medications" && created?.id && reminderTime) {
      const nextRem = { ...medReminderMap, [created.id]: reminderTime };
      setMedReminderMap(nextRem);
      const { error: preferenceError } = await persistMedicationPreferenceState(nextRem, takenMap);
      if (preferenceError) {
        showToast(
          isEn
            ? "Medication saved, but its reminder could not be synchronized."
            : "Obat tersimpan, tetapi pengingat belum berhasil disinkronkan.",
          "error"
        );
      }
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

  function startEditRecord(item) {
    setEditingRecordId(item.id);
    if (activeSection === "medications") {
      setEditTitleValue(item.medication_name || "");
      setEditStatusOrSeverity(item.status || "unknown");
      setEditReminderValue(medReminderMap[item.id] || "08:00");
      setEditDosageValue(item.dosage || "");
      setEditFrequencyValue(item.frequency || "");
    } else if (activeSection === "allergies") {
      setEditTitleValue(item.allergen_name || "");
      setEditStatusOrSeverity(item.severity || "unknown");
      setEditReactionValue(item.reaction || "");
    } else {
      setEditTitleValue(item.condition_name || "");
      setEditStatusOrSeverity(item.status || "unknown");
    }
    setEditNotesValue(item.notes || "");
  }

  async function handleSaveEditedRecord(e, item) {
    e.preventDefault();
    if (!user || !supabase) return;
    const cleanedTitle = editTitleValue.trim();
    if (!cleanedTitle) return;

    const tableName =
      activeSection === "medications"
        ? "medications"
        : activeSection === "allergies"
        ? "allergies"
        : "conditions";

    const updateFields = { notes: editNotesValue.trim() || null };
    if (activeSection === "medications") {
      updateFields.medication_name = cleanedTitle;
      updateFields.status = editStatusOrSeverity;
      updateFields.dosage = editDosageValue.trim() || null;
      updateFields.frequency = editFrequencyValue.trim() || null;
    } else if (activeSection === "allergies") {
      updateFields.allergen_name = cleanedTitle;
      updateFields.severity = editStatusOrSeverity;
      updateFields.reaction = editReactionValue.trim() || null;
    } else {
      updateFields.condition_name = cleanedTitle;
      updateFields.status = editStatusOrSeverity;
    }

    const { error } = await supabase
      .from(tableName)
      .update(updateFields)
      .eq("id", item.id)
      .eq("user_id", user.id);

    if (error) {
      setErrorInfo({
        message: isEn ? "Failed to update entry." : "Gagal memperbarui catatan.",
        solution: isEn ? "Please try again." : "Silakan coba lagi.",
        isSystemError: true,
      });
      return;
    }

    if (activeSection === "medications") {
      const nextRem = { ...medReminderMap, [item.id]: editReminderValue };
      setMedReminderMap(nextRem);
      const { error: preferenceError } = await persistMedicationPreferenceState(nextRem, takenMap);
      if (preferenceError) {
        showToast(
          isEn
            ? "Entry updated, but the reminder could not be synchronized."
            : "Catatan diperbarui, tetapi pengingat belum berhasil disinkronkan.",
          "error"
        );
      }
    }

    setEditingRecordId(null);
    showToast(isEn ? "Entry updated." : "Catatan diperbarui.");
    await Promise.all([loadSectionData(activeSection, user.id), loadDashboardData(user)]);
  }

  async function handleAddVital(e) {
    e.preventDefault();
    if (!user || !supabase) return;

    const inputValues = [systolic, diastolic, heartRate, weightKg, temperatureC].filter(
      (value) => value !== "" && value !== null && value !== undefined
    );
    if (inputValues.length === 0) {
      setErrorInfo({
        message: isEn
          ? "Enter at least one measurement."
          : "Masukkan setidaknya satu hasil pengukuran.",
        solution: isEn
          ? "Add a value before saving the vital record."
          : "Isi minimal satu nilai sebelum menyimpan tanda vital.",
        isSystemError: false,
      });
      return;
    }
    if (inputValues.some((value) => !Number.isFinite(Number(value)) || Number(value) <= 0)) {
      setErrorInfo({
        message: isEn
          ? "Measurement values must be positive numbers."
          : "Nilai pengukuran harus berupa angka lebih dari nol.",
        solution: isEn ? "Review the entered values." : "Periksa kembali nilai yang dimasukkan.",
        isSystemError: false,
      });
      return;
    }

    const submittedAt = new Date().toISOString();
    const payload = {
      user_id: user.id,
      recorded_date: vitalDate || getLocalDateString(),
      submitted_at: submittedAt,
      systolic: systolic ? Number(systolic) : null,
      diastolic: diastolic ? Number(diastolic) : null,
      heart_rate: heartRate ? Number(heartRate) : null,
      weight_kg: weightKg ? Number(weightKg) : null,
      temperature_c: temperatureC ? Number(temperatureC) : null,
      notes: vitalNote.trim() || null,
    };

    const { data: inserted, error } = await supabase
      .from("vital_signs")
      .insert(payload)
      .select("*")
      .single();

    if (error || !inserted) {
      setErrorInfo({
        message: isEn
          ? "Vital measurement could not be saved."
          : "Tanda vital belum berhasil disimpan.",
        solution:
          error?.message ||
          (isEn
            ? "Check the vital_signs table and its RLS policies."
            : "Periksa tabel vital_signs dan kebijakan RLS di Supabase."),
        isSystemError: true,
      });
      return;
    }

    const updated = [inserted, ...vitals].sort((a, b) =>
      String(b.recorded_date || "").localeCompare(String(a.recorded_date || ""))
    );
    setVitals(updated);
    localStorage.setItem(`ss-vitals-${user.id}`, JSON.stringify(updated));

    setSystolic("");
    setDiastolic("");
    setHeartRate("");
    setWeightKg("");
    setTemperatureC("");
    setVitalNote("");
    showToast(
      isEn
        ? `Vital measurement saved at ${formatSubmitTime(submittedAt, "en")}.`
        : `Catatan tanda vital tersimpan pukul ${formatSubmitTime(submittedAt, "id")}.`
    );
  }

  function startEditVital(v) {
    setEditingVitalId(v.id);
    setEditVitalDate(v.recorded_date || getLocalDateString());
    setEditSystolic(v.systolic != null ? String(v.systolic) : "");
    setEditDiastolic(v.diastolic != null ? String(v.diastolic) : "");
    setEditHeartRate(v.heart_rate != null ? String(v.heart_rate) : "");
    setEditWeightKg(v.weight_kg != null ? String(v.weight_kg) : "");
    setEditTemperatureC(v.temperature_c != null ? String(v.temperature_c) : "");
    setEditVitalNote(v.notes || "");
  }

  async function handleSaveEditedVital(e, vitalId) {
    e.preventDefault();
    if (!user || !supabase) return;

    const updatedFields = {
      recorded_date: editVitalDate || getLocalDateString(),
      systolic: editSystolic ? Number(editSystolic) : null,
      diastolic: editDiastolic ? Number(editDiastolic) : null,
      heart_rate: editHeartRate ? Number(editHeartRate) : null,
      weight_kg: editWeightKg ? Number(editWeightKg) : null,
      temperature_c: editTemperatureC ? Number(editTemperatureC) : null,
      notes: editVitalNote.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("vital_signs")
      .update(updatedFields)
      .eq("id", vitalId)
      .eq("user_id", user.id);

    if (error) {
      setErrorInfo({
        message: isEn
          ? "Vital entry could not be updated."
          : "Catatan tanda vital belum berhasil diperbarui.",
        solution: error.message,
        isSystemError: true,
      });
      return;
    }

    const nextList = vitals.map((item) =>
      item.id === vitalId ? { ...item, ...updatedFields } : item
    );
    setVitals(nextList);
    localStorage.setItem(`ss-vitals-${user.id}`, JSON.stringify(nextList));
    setEditingVitalId(null);
    showToast(isEn ? "Vital entry updated." : "Catatan tanda vital diperbarui.");
  }

  async function handleDeleteVital(vitalId) {
    if (!user || !supabase) return;

    const { error } = await supabase
      .from("vital_signs")
      .delete()
      .eq("id", vitalId)
      .eq("user_id", user.id);

    if (error) {
      setErrorInfo({
        message: isEn
          ? "Vital entry could not be deleted."
          : "Catatan tanda vital belum berhasil dihapus.",
        solution: error.message,
        isSystemError: true,
      });
      return;
    }

    const updated = vitals.filter((v) => v.id !== vitalId);
    setVitals(updated);
    localStorage.setItem(`ss-vitals-${user.id}`, JSON.stringify(updated));
    showToast(isEn ? "Vital entry removed." : "Catatan tanda vital dihapus.");
  }

  async function handleSaveEmergencyInfo(e) {
    e.preventDefault();
    if (!user) return;

    const { error } = await saveProfileFields(user.id, {
      blood_type: bloodType || null,
      emergency_contact_name: emergencyContactName.trim() || null,
      emergency_contact_phone: emergencyContactPhone.trim() || null,
      emergency_notes: emergencyNotes.trim() || null,
    });

    if (error) {
      setErrorInfo({
        message: isEn
          ? "Emergency information could not be saved."
          : "Informasi darurat belum berhasil disimpan.",
        solution: error.message,
        isSystemError: true,
      });
      return;
    }

    showToast(isEn ? "Emergency summary updated." : "Ringkasan darurat diperbarui.");
  }

  function buildEmergencySummaryText() {
    const fullName = (profileName || user?.email || "-").trim();

    if (isEn) {
      const lines = [
        "SEHAT SAKU — EMERGENCY SUMMARY",
        `Name: ${fullName}`,
        `Email: ${user?.email || "-"}`,
        `Blood Type: ${bloodType || "-"}`,
        `Emergency Contact: ${emergencyContactName || "-"} (${emergencyContactPhone || "-"})`,
        `Emergency Notes: ${emergencyNotes || "-"}`,
        "",
        "ALLERGIES:",
        ...(summaryAllergies.length
          ? summaryAllergies.map(
              (a) => `- ${a.allergen_name} (${formatEmergencyLabel(a.severity, true)})`
            )
          : ["- None recorded"]),
        "",
        "MEDICATIONS:",
        ...(summaryMeds.length
          ? summaryMeds.map(
              (m) =>
                `- ${m.medication_name} (${formatEmergencyLabel(m.status, true)})${
                  medReminderMap[m.id] ? ` [Reminder: ${medReminderMap[m.id]}]` : ""
                }`
            )
          : ["- None recorded"]),
        "",
        "HEALTH CONDITIONS:",
        ...(summaryConditions.length
          ? summaryConditions.map(
              (c) => `- ${c.condition_name} (${formatEmergencyLabel(c.status, true)})`
            )
          : ["- None recorded"]),
      ];
      return lines.join("\n");
    }

    const lines = [
      "SEHAT SAKU — RINGKASAN DARURAT",
      `Nama: ${fullName}`,
      `Email: ${user?.email || "-"}`,
      `Golongan Darah: ${bloodType || "-"}`,
      `Kontak Darurat: ${emergencyContactName || "-"} (${emergencyContactPhone || "-"})`,
      `Catatan Darurat: ${emergencyNotes || "-"}`,
      "",
      "ALERGI:",
      ...(summaryAllergies.length
        ? summaryAllergies.map(
            (a) => `- ${a.allergen_name} (${formatEmergencyLabel(a.severity, false)})`
          )
        : ["- Belum tercatat"]),
      "",
      "OBAT TERCATAT:",
      ...(summaryMeds.length
        ? summaryMeds.map(
            (m) =>
              `- ${m.medication_name} (${formatEmergencyLabel(m.status, false)})${
                medReminderMap[m.id] ? ` [Pengingat: ${medReminderMap[m.id]}]` : ""
              }`
          )
        : ["- Belum tercatat"]),
      "",
      "KONDISI KESEHATAN:",
      ...(summaryConditions.length
        ? summaryConditions.map(
            (c) => `- ${c.condition_name} (${formatEmergencyLabel(c.status, false)})`
          )
        : ["- Belum tercatat"]),
    ];
    return lines.join("\n");
  }

  function handleDownloadEmergencySummary() {
    const blob = new Blob([buildEmergencySummaryText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = isEn ? "emergency-summary-sehat-saku.txt" : "ringkasan-darurat-sehat-saku.txt";
    a.click();
    URL.revokeObjectURL(url);
    showToast(isEn ? "Emergency summary downloaded." : "Ringkasan darurat diunduh.");
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildEmergencySummaryText());
      showToast(isEn ? "Summary copied to clipboard." : "Ringkasan disalin ke clipboard.");
    } catch {
      showToast(
        isEn ? "Unable to copy automatically." : "Tidak dapat menyalin otomatis.",
        "error"
      );
    }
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
      visitId: docVisitId || null,
    });

    setUploadingDoc(false);
    if (error) {
      setErrorInfo({
        message: error.message,
        solution: isEn
          ? "Ensure the storage bucket is active."
          : "Pastikan bucket penyimpanan aktif.",
        isSystemError: true,
      });
      return;
    }

    setDocTitle("");
    setDocFile(null);
    setDocVisitId("");
    const inputEl = document.getElementById("dashDocFile");
    if (inputEl) inputEl.value = "";
    showToast(isEn ? "Document uploaded privately." : "Dokumen berhasil diunggah.");
    await Promise.all([loadSectionData("documents", user.id), loadDashboardData(user)]);
  }

  async function handleOpenDoc(storagePath) {
    const previewWindow = window.open("about:blank", "_blank");
    if (previewWindow) previewWindow.opener = null;

    const { signedUrl, error } = await createDocumentSignedUrl(storagePath, 60);
    if (error || !signedUrl) {
      previewWindow?.close();
      setErrorInfo({
        message: isEn ? "Unable to open document." : "Tidak dapat membuka dokumen.",
        solution:
          error?.message ||
          (isEn ? "Try again shortly." : "Coba kembali sebentar lagi."),
        isSystemError: true,
      });
      return;
    }

    if (previewWindow) {
      previewWindow.location.replace(signedUrl);
    } else {
      window.location.assign(signedUrl);
    }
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

    if (deleteTarget.kind === "medications") {
      const nextReminders = { ...medReminderMap };
      const nextTaken = { ...takenMap };
      delete nextReminders[deleteTarget.id];
      delete nextTaken[deleteTarget.id];
      setMedReminderMap(nextReminders);
      setTakenMap(nextTaken);
      const { error: preferenceError } = await persistMedicationPreferenceState(
        nextReminders,
        nextTaken
      );
      if (preferenceError) {
        setErrorInfo({
          message: isEn
            ? "The medication was deleted, but its reminder state could not be synchronized."
            : "Obat terhapus, tetapi status pengingatnya belum berhasil disinkronkan.",
          solution: preferenceError.message,
          isSystemError: true,
        });
      }
    }

    showToast(isEn ? "Item deleted." : "Data berhasil dihapus.");
    await Promise.all([loadSectionData(activeSection, user.id), loadDashboardData(user)]);
  }

  async function handleLogout() {
    setProfileMenuOpen(false);
    setHoveredMenuItem(null);
    setViewProfileOpen(false);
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

    if (typeof enteredPassword !== "string" || !enteredPassword.trim()) {
      setDeleteAccountError(
        isEn ? "Enter your account password." : "Masukkan password akun terlebih dahulu."
      );
      return;
    }

    setBusyDelete(true);
    setDeleteAccountError("");

    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: enteredPassword,
      });

      if (authErr) {
        setDeleteAccountError(
          isEn
            ? "Password does not match. Please try again."
            : "Password tidak sesuai. Silakan coba lagi."
        );
        return;
      }

      const { error: deleteError } = await supabase.functions.invoke("delete-own-user", {
        body: {},
      });

      if (deleteError) {
        setDeleteAccountError(
          isEn
            ? `Account deletion is not ready. Deploy the delete-own-user Edge Function first. Details: ${deleteError.message}`
            : `Penghapusan akun belum siap. Publikasikan Edge Function delete-own-user terlebih dahulu. Detail: ${deleteError.message}`
        );
        return;
      }

      const userId = user.id;
      [
        `ss-phone-${userId}`,
        `ss-vitals-${userId}`,
        `ss-followup-${userId}`,
        `ss-nickname-${userId}`,
        `ss-nickname-asked-${userId}`,
        `ss-avatar-${userId}`,
        `ss-med-reminders-${userId}`,
        `ss-med-taken-${userId}`,
      ].forEach((key) => localStorage.removeItem(key));

      ["ss-med-reminders", "ss-med-taken", "ss-theme", "ss-lang"].forEach((key) =>
        localStorage.removeItem(key)
      );

      await supabase.auth.signOut();
      setDeleteAccountPasswordOpen(false);
      router.replace("/login");
    } catch (error) {
      setDeleteAccountError(
        error?.message ||
          (isEn
            ? "Account deletion failed unexpectedly."
            : "Penghapusan akun gagal karena kesalahan tak terduga.")
      );
    } finally {
      setBusyDelete(false);
    }
  }

  async function toggleTaken(id) {
    if (!user) return;
    const next = { ...takenMap, [id]: !takenMap[id] };
    setTakenMap(next);
    const { error } = await persistMedicationPreferenceState(medReminderMap, next);
    if (error) {
      setErrorInfo({
        message: isEn
          ? "Medication status could not be synchronized."
          : "Status obat belum berhasil disinkronkan.",
        solution: error.message,
        isSystemError: true,
      });
    }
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

  const callName = nickname || (profileName || (isEn ? "User" : "Pengguna")).split(" ")[0];
  const homeHeadline = `${getTimeGreeting(lang, nowClock)}, ${callName}`;
  const homeSubtext = isEn
    ? "Here is your health record summary."
    : "Berikut ringkasan catatan kesehatan Anda.";

  const popupSurface = "var(--panel, var(--surface, #ffffff))";
  const popupBorder = "var(--border, #e2e8f0)";
  const popupHover = "var(--surface-active, rgba(148, 163, 184, 0.14))";
  const modalBackdropStyle = {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(15, 23, 42, 0.25)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
  };

  const navItems = [
    { key: "home", label: isEn ? "Home" : "Beranda" },
    { key: "history", label: isEn ? "Health History" : "Riwayat Kesehatan" },
    { key: "documents", label: isEn ? "Medical Documents" : "Dokumen Medis" },
    { key: "medications", label: isEn ? "Medications" : "Riwayat Obat" },
    { key: "allergies", label: isEn ? "Allergies" : "Alergi" },
    { key: "conditions", label: isEn ? "Health Conditions" : "Kondisi Kesehatan" },
    { key: "vitals", label: isEn ? "Vital Signs" : "Tanda Vital" },
    { key: "emergency", label: isEn ? "Emergency Summary" : "Ringkasan Darurat" },
  ];

  const sectionTitle =
    activeSection === "home"
      ? homeHeadline
      : activeSection === "settings"
      ? isEn
        ? "Settings"
        : "Pengaturan"
      : navItems.find((n) => n.key === activeSection)?.label || "";

  const sectionSubtext =
    activeSection === "home"
      ? homeSubtext
      : activeSection === "history"
      ? `${counts.visits} ${isEn ? "records saved" : "catatan tersimpan"}`
      : activeSection === "settings"
      ? isEn
        ? "Manage your account details and accessibility preferences."
        : "Kelola informasi akun dan preferensi aksesibilitas Anda."
      : isEn
      ? "Personal health record managed by you."
      : "Catatan ini adalah catatan pribadi yang Anda masukkan sendiri.";

  const sidebarToggleHint = sidebarCollapsed
    ? isEn
      ? "Expand sidebar"
      : "Buka sidebar"
    : isEn
    ? "Collapse sidebar"
    : "Tutup sidebar";

  return (
    <div className="dashboard-shell">
      <ToastPopup toast={toast} onClose={() => setToast(null)} />

      <AccountModals
        isEn={isEn}
        modalBackdropStyle={modalBackdropStyle}
        popupSurface={popupSurface}
        popupBorder={popupBorder}
        popupHover={popupHover}
        emailModalOpen={emailModalOpen}
        onCloseEmailModal={() => setEmailModalOpen(false)}
        onOpenEmailModal={handleOpenEmailModal}
        emailInputValue={emailInputValue}
        onChangeEmailInput={setEmailInputValue}
        onSubmitEmailModal={handleSubmitEmailModal}
        passwordModalOpen={passwordModalOpen}
        onClosePasswordModal={() => setPasswordModalOpen(false)}
        onOpenPasswordModal={handleOpenPasswordModal}
        newPassword={newPassword}
        onChangeNewPassword={setNewPassword}
        confirmPassword={confirmPassword}
        onChangeConfirmPassword={setConfirmPassword}
        onSubmitPasswordModal={handleSubmitPasswordModal}
        passwordPopupOpen={passwordPopupOpen}
        onClosePasswordPopup={() => {
          setPasswordPopupOpen(false);
          setPasswordPopupError("");
          setConfirmPasswordInput("");
          setPendingSecurityAction(null);
        }}
        onBackFromPasswordPopup={handleBackFromPasswordPopup}
        onOpenForgotPassword={() => {
          setPasswordPopupOpen(false);
          setPasswordPopupError("");
          setConfirmPasswordInput("");
          setPendingSecurityAction(null);
          router.push("/forgot-password");
        }}
        pendingSecurityAction={pendingSecurityAction}
        passwordPopupError={passwordPopupError}
        confirmPasswordInput={confirmPasswordInput}
        onChangeConfirmPasswordInput={setConfirmPasswordInput}
        onConfirmPasswordPopupSubmit={handleConfirmPasswordPopupSubmit}
        savingAccount={savingAccount}
        nicknamePopupOpen={nicknamePopupOpen}
        onCloseNicknamePopup={handleCloseNicknamePopup}
        nicknameInput={nicknameInput}
        onChangeNicknameInput={setNicknameInput}
        onSaveNicknamePopup={handleSaveNicknamePopup}
        viewProfileOpen={viewProfileOpen}
        onCloseViewProfile={() => setViewProfileOpen(false)}
        avatarUrl={avatarUrl}
        callName={callName}
        profileName={profileName}
        userEmail={user?.email}
        nickname={nickname}
        phoneNumber={phoneNumber}
        onAvatarUpload={handleAvatarUpload}
        onRemoveAvatar={handleRemoveAvatar}
        onEditInSettings={() => {
          setViewProfileOpen(false);
          openSettingsSection("account");
        }}
      />

      <DashboardSidebar
        isEn={isEn}
        navItems={navItems}
        activeSection={activeSection}
        sidebarCollapsed={sidebarCollapsed}
        sidebarToggleHint={sidebarToggleHint}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onSelectSection={handleSelectSection}
        profileMenuOpen={profileMenuOpen}
        onToggleProfileMenu={() => setProfileMenuOpen((prev) => !prev)}
        onCloseProfileMenu={() => {
          setProfileMenuOpen(false);
          setHoveredMenuItem(null);
        }}
        hoveredMenuItem={hoveredMenuItem}
        onHoverMenuItem={setHoveredMenuItem}
        onOpenViewProfile={openViewProfileModal}
        onOpenSettings={() => openSettingsSection("account")}
        onLogout={handleLogout}
        avatarUrl={avatarUrl}
        profileName={profileName}
        nickname={nickname}
        callName={callName}
        userEmail={user?.email}
        popupSurface={popupSurface}
        popupBorder={popupBorder}
        popupHover={popupHover}
        renderSectionIcon={(key) => <SectionIcon name={key} />}
      />

      {/* Konten Utama */}
      <div className="dashboard-content">
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h1
                className="title-lg"
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                {activeSection !== "home" && <SectionIcon name={activeSection} />}
                <span>{sectionTitle}</span>
              </h1>
              <p className="muted" style={{ marginTop: "6px", marginBottom: 0 }}>
                {sectionSubtext}
              </p>
            </div>

            {activeSection !== "settings" && (
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleDownloadEmergencySummary}
                  className="btn btn-secondary"
                >
                  {isEn ? "Download .TXT" : "Unduh Ringkasan"}
                </button>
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
            )}
          </div>
        </div>

        <SmartAlert error={errorInfo} />

        {activeSection === "settings" && (
          <SettingsPanel
            isEn={isEn}
            settingsTab={settingsTab}
            onChangeTab={setSettingsTab}
            accountMessage={accountMessage}
            pendingVerificationEmail={pendingVerificationEmail}
            editFullName={editFullName}
            onChangeFullName={setEditFullName}
            editNickname={editNickname}
            onChangeNickname={setEditNickname}
            editPhone={editPhone}
            onChangePhone={setEditPhone}
            editEmail={editEmail}
            userEmail={user?.email}
            savingAccount={savingAccount}
            hasAccountDataChanges={hasAccountDataChanges}
            onSaveAccountData={handleSaveAccountData}
            onOpenEmailModal={handleOpenEmailModal}
            onOpenPasswordModal={handleOpenPasswordModal}
            onOpenDeleteAccount={() => setDeleteAccountConfirmOpen(true)}
            theme={theme}
            onApplyTheme={applyTheme}
            lang={lang}
            onChangeLang={handleChangeLang}
            popupHover={popupHover}
            popupBorder={popupBorder}
          />
        )}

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
                  <label htmlFor="nextFollowUpDate">
                    {isEn
                      ? "Next follow-up date (optional)"
                      : "Tanggal kontrol berikutnya (opsional)"}
                  </label>
                  <input
                    id="nextFollowUpDate"
                    type="date"
                    value={nextFollowUpDate}
                    onChange={(e) => setNextFollowUpDate(e.target.value)}
                    className="control"
                  />
                </div>
              </div>
              <div className="grid-2">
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
                  {saving
                    ? isEn
                      ? "Saving..."
                      : "Menyimpan..."
                    : isEn
                    ? "Save record"
                    : "Simpan catatan"}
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
                      <div className="visit-title">
                        1. {isEn ? "Add your first record" : "Tambah catatan pertama"}
                      </div>
                      <div className="visit-meta">
                        {isEn
                          ? "Start with your latest visit."
                          : "Mulai dengan kunjungan terakhir Anda."}
                      </div>
                    </div>
                    <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary">
                      {isEn ? "Add" : "Tambah"}
                    </button>
                  </div>
                  <div className="visit-row">
                    <div>
                      <div className="visit-title">
                        2. {isEn ? "Upload medical documents" : "Unggah dokumen medis"}
                      </div>
                      <div className="visit-meta">
                        {isEn
                          ? "Store lab results privately."
                          : "Simpan hasil lab atau surat rujukan secara privat."}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("documents")}
                      className="btn btn-secondary"
                    >
                      {isEn ? "Open" : "Buka"}
                    </button>
                  </div>
                  <div className="visit-row">
                    <div>
                      <div className="visit-title">
                        3.{" "}
                        {isEn
                          ? "Log medications, vitals, or emergency info"
                          : "Catat obat, tanda vital, atau info darurat"}
                      </div>
                      <div className="visit-meta">
                        {isEn
                          ? "Keep personal notes organized."
                          : "Tambahkan jika Anda ingin menyimpannya."}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("emergency")}
                      className="btn btn-secondary"
                    >
                      {isEn ? "Open" : "Buka"}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid-2" style={{ gridTemplateColumns: "2fr 1fr", alignItems: "start" }}>
                <div className="panel">
                  <div className="panel-header">
                    <h2 className="title-md" style={{ margin: 0 }}>
                      {isEn ? "Recent activity" : "Aktivitas terbaru"}
                    </h2>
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
                            {followUpMap[item.id]
                              ? ` • ${isEn ? "Follow-up" : "Kontrol"}: ${followUpMap[item.id]}`
                              : ""}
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
                    <button
                      type="button"
                      onClick={() => handleSelectSection("history")}
                      className="visit-row"
                      style={{ width: "100%", textAlign: "left" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <SectionIcon name="history" />
                        <span>{isEn ? "View health history" : "Lihat riwayat kesehatan"}</span>
                      </span>
                      <span>›</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("vitals")}
                      className="visit-row"
                      style={{ width: "100%", textAlign: "left" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <SectionIcon name="vitals" />
                        <span>{isEn ? "Log vital signs" : "Catat tanda vital"}</span>
                      </span>
                      <span>›</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectSection("emergency")}
                      className="visit-row"
                      style={{ width: "100%", textAlign: "left" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <SectionIcon name="emergency" />
                        <span>{isEn ? "Emergency summary" : "Ringkasan darurat"}</span>
                      </span>
                      <span>›</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeSection === "history" &&
          (selectedVisit ? (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <div className="visit-meta">
                    {selectedVisit.visit_date} • {selectedVisit.visit_type}
                  </div>
                  <h2 className="title-lg" style={{ marginTop: "4px" }}>
                    {selectedVisit.reason}
                  </h2>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedVisit(null)}
                    className="btn btn-secondary"
                  >
                    {isEn ? "Back to list" : "Kembali ke daftar"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editingVisitId === selectedVisit.id
                        ? setEditingVisitId(null)
                        : startEditVisit(selectedVisit)
                    }
                    className="btn btn-secondary"
                  >
                    {editingVisitId === selectedVisit.id
                      ? isEn
                        ? "Close edit"
                        : "Tutup edit"
                      : isEn
                      ? "Edit"
                      : "Ubah"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        ...selectedVisit,
                        kind: "visit",
                        label: selectedVisit.reason,
                      })
                    }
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
                  <div className="stat-label">
                    {isEn ? "Next follow-up" : "Tanggal kontrol berikutnya"}
                  </div>
                  <div style={{ fontWeight: 600 }}>{followUpMap[selectedVisit.id] || "-"}</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-label" style={{ marginBottom: "6px" }}>
                  {isEn ? "Summary" : "Ringkasan"}
                </div>
                <p style={{ margin: 0, fontSize: "14px" }}>
                  {selectedVisit.summary ||
                    (isEn ? "No summary notes." : "Belum ada catatan ringkasan.")}
                </p>
              </div>

              {editingVisitId === selectedVisit.id && (
                <form
                  onSubmit={handleSaveEditedVisit}
                  className="stat-card"
                  style={{ marginTop: "16px" }}
                >
                  <h3 className="title-md">
                    {isEn ? "Edit health record" : "Ubah catatan kesehatan"}
                  </h3>
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="editVisitDate">
                        {isEn ? "Visit date" : "Tanggal kunjungan"}
                      </label>
                      <input
                        id="editVisitDate"
                        type="date"
                        required
                        value={editVisitDate}
                        onChange={(e) => setEditVisitDate(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="editVisitType">{isEn ? "Category" : "Kategori"}</label>
                      <select
                        id="editVisitType"
                        value={editVisitType}
                        onChange={(e) => setEditVisitType(e.target.value)}
                        className="control"
                      >
                        <option value="Visit">{isEn ? "Visit" : "Kunjungan"}</option>
                        <option value="Laboratory">{isEn ? "Laboratory" : "Laboratorium"}</option>
                        <option value="Immunization">{isEn ? "Immunization" : "Imunisasi"}</option>
                        <option value="Prescription">{isEn ? "Prescription" : "Resep"}</option>
                        <option value="Other">{isEn ? "Other" : "Lainnya"}</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="editVisitReason">
                        {isEn ? "Title" : "Judul catatan"}
                      </label>
                      <input
                        id="editVisitReason"
                        type="text"
                        required
                        value={editVisitReason}
                        onChange={(e) => setEditVisitReason(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="editVisitFacility">
                        {isEn ? "Facility" : "Fasilitas kesehatan"}
                      </label>
                      <input
                        id="editVisitFacility"
                        type="text"
                        value={editVisitFacility}
                        onChange={(e) => setEditVisitFacility(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="editVisitFollowUp">
                        {isEn ? "Next follow-up" : "Tanggal kontrol berikutnya"}
                      </label>
                      <input
                        id="editVisitFollowUp"
                        type="date"
                        value={editVisitFollowUp}
                        onChange={(e) => setEditVisitFollowUp(e.target.value)}
                        className="control"
                      />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="editVisitSummary">{isEn ? "Summary" : "Ringkasan"}</label>
                    <textarea
                      id="editVisitSummary"
                      rows={3}
                      value={editVisitSummary}
                      onChange={(e) => setEditVisitSummary(e.target.value)}
                      className="control"
                    />
                  </div>
                  <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEditingVisitId(null)}
                    >
                      {isEn ? "Cancel" : "Batal"}
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving
                        ? isEn
                          ? "Saving..."
                          : "Menyimpan..."
                        : isEn
                        ? "Save changes"
                        : "Simpan perubahan"}
                    </button>
                  </div>
                </form>
              )}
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
                  placeholder={
                    isEn
                      ? "Search title, facility, or category"
                      : "Cari judul, fasilitas, atau kategori"
                  }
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
                <div className="empty-box">
                  {isEn ? "No records match." : "Belum ada catatan yang cocok."}
                </div>
              ) : (
                <div className="visit-list">
                  {pagedVisits.map((item) => (
                    <div key={item.id} className="visit-row">
                      <div>
                        <div className="visit-meta">
                          {item.visit_date} • {item.facility_name || "-"}
                          {followUpMap[item.id]
                            ? ` • ${isEn ? "Follow-up" : "Kontrol"}: ${followUpMap[item.id]}`
                            : ""}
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

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "16px",
                }}
              >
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
                  {isEn
                    ? `Page ${visitPage} of ${totalPages}`
                    : `Halaman ${visitPage} dari ${totalPages}`}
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
          ))}

        {activeSection === "documents" && (
          <>
            <div className="panel">
              <h2 className="title-md">
                {isEn ? "Upload new document" : "Unggah dokumen baru"}
              </h2>
              <form onSubmit={handleUploadDoc}>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="dashDocTitle">
                      {isEn ? "Document title" : "Judul dokumen"}
                    </label>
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
                      {isEn
                        ? "File (PDF, JPG, PNG — max 10 MB)"
                        : "Pilih file (PDF, JPG, PNG — maks. 10 MB)"}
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
                <div className="field">
                  <label htmlFor="dashDocVisit">
                    {isEn
                      ? "Link to a health visit (optional)"
                      : "Hubungkan ke riwayat kunjungan (opsional)"}
                  </label>
                  <select
                    id="dashDocVisit"
                    value={docVisitId}
                    onChange={(e) => setDocVisitId(e.target.value)}
                    className="control"
                  >
                    <option value="">{isEn ? "No linked visit" : "Tidak dihubungkan"}</option>
                    {allVisits.map((visit) => (
                      <option key={visit.id} value={visit.id}>
                        {visit.visit_date} — {visit.reason}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" disabled={uploadingDoc || !docFile} className="btn btn-primary">
                  {uploadingDoc
                    ? isEn
                      ? "Uploading..."
                      : "Mengunggah..."
                    : isEn
                    ? "Upload document"
                    : "Unggah dokumen"}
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
                <div className="empty-box">
                  {isEn ? "No documents uploaded yet." : "Belum ada dokumen yang diunggah."}
                </div>
              ) : (
                <div className="visit-list">
                  {filteredDocs.map((item) => (
                    <div key={item.id} className="visit-row">
                      <div>
                        <div className="visit-meta">
                          {item.original_filename} •{" "}
                          {Math.max(1, Math.round(item.file_size_bytes / 1024))} KB
                        </div>
                        <div className="visit-title">{item.title}</div>
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => handleOpenDoc(item.storage_path)}
                          className="btn btn-secondary"
                          style={{ padding: "6px 12px", fontSize: "13px" }}
                        >
                          {isEn ? "Open" : "Lihat"}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ ...item, kind: "document", label: item.title })
                          }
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

        {(activeSection === "medications" ||
          activeSection === "allergies" ||
          activeSection === "conditions") && (
          <>
            <div className="panel">
              <div className="panel-header" style={{ alignItems: "center" }}>
                <h2 className="title-md" style={{ margin: 0 }}>
                  {isEn ? "Add entry" : "Tambah catatan"}
                </h2>
                {activeSection === "medications" && (
                  <button
                    type="button"
                    onClick={handleEnableMedicationNotifications}
                    className="btn btn-secondary"
                    style={{ padding: "6px 10px", fontSize: "12px" }}
                  >
                    {isEn ? "Enable browser reminders" : "Aktifkan notifikasi"}
                  </button>
                )}
              </div>
              {activeSection === "medications" && (
                <p className="muted" style={{ fontSize: "12px", marginTop: "-6px" }}>
                  {isEn
                    ? "Browser reminders work while Sehat Saku is open on this device."
                    : "Notifikasi browser berjalan selama Sehat Saku terbuka di perangkat ini."}
                </p>
              )}
              <form onSubmit={handleCreateRecord}>
                {activeSection === "medications" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dMedName">{isEn ? "Medication name" : "Nama obat"}</label>
                      <input
                        id="dMedName"
                        type="text"
                        required
                        value={medName}
                        onChange={(e) => setMedName(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="dMedStatus">{isEn ? "Status" : "Status"}</label>
                      <select
                        id="dMedStatus"
                        value={medStatus}
                        onChange={(e) => setMedStatus(e.target.value)}
                        className="control"
                      >
                        <option value="taking">{isEn ? "In use" : "Sedang digunakan"}</option>
                        <option value="stopped">{isEn ? "Stopped" : "Dihentikan"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="dDosage">
                        {isEn ? "Dosage (optional)" : "Dosis (opsional)"}
                      </label>
                      <input
                        id="dDosage"
                        type="text"
                        value={dosage}
                        onChange={(e) => setDosage(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="dFrequency">
                        {isEn ? "Frequency (optional)" : "Frekuensi (opsional)"}
                      </label>
                      <input
                        id="dFrequency"
                        type="text"
                        value={frequency}
                        onChange={(e) => setFrequency(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="dReminderTime">
                        {isEn ? "Daily reminder time" : "Jam pengingat harian"}
                      </label>
                      <input
                        id="dReminderTime"
                        type="time"
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="control"
                      />
                    </div>
                  </div>
                )}

                {activeSection === "allergies" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dAllergen">{isEn ? "Allergen" : "Alergen"}</label>
                      <input
                        id="dAllergen"
                        type="text"
                        required
                        value={allergenName}
                        onChange={(e) => setAllergenName(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="dSeverity">{isEn ? "Level" : "Tingkat"}</label>
                      <select
                        id="dSeverity"
                        value={severity}
                        onChange={(e) => setSeverity(e.target.value)}
                        className="control"
                      >
                        <option value="mild">{isEn ? "Mild" : "Ringan"}</option>
                        <option value="moderate">{isEn ? "Moderate" : "Sedang"}</option>
                        <option value="severe">{isEn ? "Severe" : "Berat"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <label htmlFor="dReaction">
                        {isEn ? "Reaction (optional)" : "Reaksi (opsional)"}
                      </label>
                      <input
                        id="dReaction"
                        type="text"
                        value={reaction}
                        onChange={(e) => setReaction(e.target.value)}
                        className="control"
                      />
                    </div>
                  </div>
                )}

                {activeSection === "conditions" && (
                  <div className="grid-2">
                    <div className="field">
                      <label htmlFor="dCondition">{isEn ? "Condition" : "Kondisi"}</label>
                      <input
                        id="dCondition"
                        type="text"
                        required
                        value={conditionName}
                        onChange={(e) => setConditionName(e.target.value)}
                        className="control"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="dCondStatus">{isEn ? "Status" : "Status"}</label>
                      <select
                        id="dCondStatus"
                        value={condStatus}
                        onChange={(e) => setCondStatus(e.target.value)}
                        className="control"
                      >
                        <option value="active">{isEn ? "Active" : "Aktif"}</option>
                        <option value="resolved">{isEn ? "Resolved" : "Selesai"}</option>
                        <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="dRecNotes">
                    {isEn ? "Additional notes (optional)" : "Catatan tambahan (opsional)"}
                  </label>
                  <textarea
                    id="dRecNotes"
                    rows={2}
                    value={recNotes}
                    onChange={(e) => setRecNotes(e.target.value)}
                    className="control"
                  />
                </div>

                <button type="submit" disabled={savingRecord} className="btn btn-primary">
                  {savingRecord
                    ? isEn
                      ? "Saving..."
                      : "Menyimpan..."
                    : isEn
                    ? "Save entry"
                    : "Simpan catatan"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">{isEn ? "Saved entries" : "Daftar tersimpan"}</h2>
              {loadingRecords ? (
                <p className="muted">{isEn ? "Loading data..." : "Memuat data..."}</p>
              ) : records.length === 0 ? (
                <div className="empty-box">
                  {isEn ? "No entries yet." : "Belum ada catatan pada bagian ini."}
                </div>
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
                    const isEditing = editingRecordId === item.id;

                    return (
                      <div
                        key={item.id}
                        className="visit-row"
                        style={{ flexDirection: "column", alignItems: "stretch" }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <div className="visit-title">{titleText}</div>
                            <div className="visit-meta">
                              {[
                                item.notes,
                                activeSection === "medications" && medReminderMap[item.id]
                                  ? `${isEn ? "Reminder" : "Pengingat"}: ${medReminderMap[item.id]}`
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" • ")}
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              flexWrap: "wrap",
                            }}
                          >
                            <span className="badge">{formatEmergencyLabel(badgeText, isEn)}</span>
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
                              onClick={() =>
                                isEditing ? setEditingRecordId(null) : startEditRecord(item)
                              }
                              className="btn btn-secondary"
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {isEditing
                                ? isEn
                                  ? "Cancel"
                                  : "Batal"
                                : isEn
                                ? "Edit"
                                : "Ubah"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteTarget({ ...item, kind: activeSection, label: titleText })
                              }
                              className="btn btn-danger"
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {isEn ? "Delete" : "Hapus"}
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <form
                            onSubmit={(e) => handleSaveEditedRecord(e, item)}
                            style={{
                              marginTop: "12px",
                              paddingTop: "12px",
                              borderTop: "1px solid var(--border, #e2e8f0)",
                            }}
                          >
                            <div className="grid-2">
                              <div className="field">
                                <label>{isEn ? "Name" : "Nama"}</label>
                                <input
                                  type="text"
                                  required
                                  value={editTitleValue}
                                  onChange={(e) => setEditTitleValue(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>
                                  {activeSection === "allergies"
                                    ? isEn
                                      ? "Level"
                                      : "Tingkat"
                                    : isEn
                                    ? "Status"
                                    : "Status"}
                                </label>
                                {activeSection === "medications" && (
                                  <select
                                    value={editStatusOrSeverity}
                                    onChange={(e) => setEditStatusOrSeverity(e.target.value)}
                                    className="control"
                                  >
                                    <option value="taking">
                                      {isEn ? "In use" : "Sedang digunakan"}
                                    </option>
                                    <option value="stopped">
                                      {isEn ? "Stopped" : "Dihentikan"}
                                    </option>
                                    <option value="unknown">
                                      {isEn ? "Unknown" : "Tidak diketahui"}
                                    </option>
                                  </select>
                                )}
                                {activeSection === "allergies" && (
                                  <select
                                    value={editStatusOrSeverity}
                                    onChange={(e) => setEditStatusOrSeverity(e.target.value)}
                                    className="control"
                                  >
                                    <option value="mild">{isEn ? "Mild" : "Ringan"}</option>
                                    <option value="moderate">{isEn ? "Moderate" : "Sedang"}</option>
                                    <option value="severe">{isEn ? "Severe" : "Berat"}</option>
                                    <option value="unknown">
                                      {isEn ? "Unknown" : "Tidak diketahui"}
                                    </option>
                                  </select>
                                )}
                                {activeSection === "conditions" && (
                                  <select
                                    value={editStatusOrSeverity}
                                    onChange={(e) => setEditStatusOrSeverity(e.target.value)}
                                    className="control"
                                  >
                                    <option value="active">{isEn ? "Active" : "Aktif"}</option>
                                    <option value="resolved">
                                      {isEn ? "Resolved" : "Selesai"}
                                    </option>
                                    <option value="unknown">
                                      {isEn ? "Unknown" : "Tidak diketahui"}
                                    </option>
                                  </select>
                                )}
                              </div>
                              {activeSection === "medications" && (
                                <>
                                  <div className="field">
                                    <label>{isEn ? "Dosage" : "Dosis"}</label>
                                    <input
                                      type="text"
                                      value={editDosageValue}
                                      onChange={(e) => setEditDosageValue(e.target.value)}
                                      className="control"
                                    />
                                  </div>
                                  <div className="field">
                                    <label>{isEn ? "Frequency" : "Frekuensi"}</label>
                                    <input
                                      type="text"
                                      value={editFrequencyValue}
                                      onChange={(e) => setEditFrequencyValue(e.target.value)}
                                      className="control"
                                    />
                                  </div>
                                  <div className="field">
                                    <label>
                                      {isEn ? "Daily reminder time" : "Jam pengingat harian"}
                                    </label>
                                    <input
                                      type="time"
                                      value={editReminderValue}
                                      onChange={(e) => setEditReminderValue(e.target.value)}
                                      className="control"
                                    />
                                  </div>
                                </>
                              )}
                              {activeSection === "allergies" && (
                                <div className="field">
                                  <label>{isEn ? "Reaction" : "Reaksi"}</label>
                                  <input
                                    type="text"
                                    value={editReactionValue}
                                    onChange={(e) => setEditReactionValue(e.target.value)}
                                    className="control"
                                  />
                                </div>
                              )}
                              <div className="field">
                                <label>{isEn ? "Notes" : "Catatan"}</label>
                                <input
                                  type="text"
                                  value={editNotesValue}
                                  onChange={(e) => setEditNotesValue(e.target.value)}
                                  className="control"
                                />
                              </div>
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                              <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ padding: "6px 12px", fontSize: "13px" }}
                              >
                                {isEn ? "Save changes" : "Simpan perubahan"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {activeSection === "vitals" && (
          <>
            <div className="panel">
              <h2
                className="title-md"
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <SectionIcon name="vitals" />
                <span>{isEn ? "Record vital signs" : "Catat tanda vital mandiri"}</span>
              </h2>
              <form onSubmit={handleAddVital}>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="vitalDate">{isEn ? "Date" : "Tanggal"}</label>
                    <input
                      id="vitalDate"
                      type="date"
                      required
                      value={vitalDate}
                      onChange={(e) => setVitalDate(e.target.value)}
                      className="control"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="systolic">
                      {isEn ? "Systolic BP (mmHg)" : "Tekanan darah sistolik (mmHg)"}
                    </label>
                    <input
                      id="systolic"
                      type="number"
                      min="50"
                      max="260"
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      className="control"
                      placeholder="120"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="diastolic">
                      {isEn ? "Diastolic BP (mmHg)" : "Tekanan darah diastolik (mmHg)"}
                    </label>
                    <input
                      id="diastolic"
                      type="number"
                      min="30"
                      max="160"
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      className="control"
                      placeholder="80"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="heartRate">
                      {isEn ? "Heart rate (bpm)" : "Denyut nadi (bpm)"}
                    </label>
                    <input
                      id="heartRate"
                      type="number"
                      min="30"
                      max="220"
                      value={heartRate}
                      onChange={(e) => setHeartRate(e.target.value)}
                      className="control"
                      placeholder="72"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="weightKg">
                      {isEn ? "Weight (kg)" : "Berat badan (kg)"}
                    </label>
                    <input
                      id="weightKg"
                      type="number"
                      step="0.1"
                      min="1"
                      max="350"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      className="control"
                      placeholder="58.5"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="temperatureC">
                      {isEn ? "Body temperature (°C)" : "Suhu tubuh (°C)"}
                    </label>
                    <input
                      id="temperatureC"
                      type="number"
                      step="0.1"
                      min="32"
                      max="43"
                      value={temperatureC}
                      onChange={(e) => setTemperatureC(e.target.value)}
                      className="control"
                      placeholder="36.6"
                    />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="vitalNote">
                    {isEn ? "Notes (optional)" : "Catatan (opsional)"}
                  </label>
                  <input
                    id="vitalNote"
                    type="text"
                    value={vitalNote}
                    onChange={(e) => setVitalNote(e.target.value)}
                    className="control"
                    placeholder={isEn ? "Measured in the morning" : "Diukur pagi hari"}
                  />
                </div>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save measurement" : "Simpan tanda vital"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">
                {isEn ? "Measurement history" : "Riwayat pengukuran"}
              </h2>
              {vitals.length === 0 ? (
                <div className="empty-box">
                  {isEn ? "No vital measurements recorded yet." : "Belum ada catatan tanda vital."}
                </div>
              ) : (
                <div className="visit-list">
                  {vitals.map((v) => {
                    const submitClock = formatSubmitTime(v.submitted_at || v.created_at, lang);
                    const isEditing = editingVitalId === v.id;
                    return (
                      <div
                        key={v.id}
                        className="visit-row"
                        style={{ flexDirection: "column", alignItems: "stretch" }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <div className="visit-meta">
                              {v.recorded_date}
                              {submitClock
                                ? ` • ${isEn ? "Submitted at" : "Waktu submit"}: ${submitClock}`
                                : ""}
                            </div>
                            <div className="visit-title">
                              {[
                                v.systolic || v.diastolic
                                  ? `${isEn ? "BP" : "TD"}: ${v.systolic || "-"}/${v.diastolic || "-"} mmHg`
                                  : "",
                                v.heart_rate ? `${isEn ? "HR" : "Nadi"}: ${v.heart_rate} bpm` : "",
                                v.weight_kg ? `${isEn ? "Weight" : "BB"}: ${v.weight_kg} kg` : "",
                                v.temperature_c
                                  ? `${isEn ? "Temp" : "Suhu"}: ${v.temperature_c} °C`
                                  : "",
                              ]
                                .filter(Boolean)
                                .join(" • ") || (isEn ? "Vital entry" : "Catatan pengukuran")}
                            </div>
                            {v.notes && <div className="visit-meta">{v.notes}</div>}
                          </div>
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              onClick={() => (isEditing ? setEditingVitalId(null) : startEditVital(v))}
                              className="btn btn-secondary"
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {isEditing
                                ? isEn
                                  ? "Cancel"
                                  : "Batal"
                                : isEn
                                ? "Edit"
                                : "Ubah"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVital(v.id)}
                              className="btn btn-danger"
                              style={{ padding: "6px 12px", fontSize: "13px" }}
                            >
                              {isEn ? "Delete" : "Hapus"}
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <form
                            onSubmit={(e) => handleSaveEditedVital(e, v.id)}
                            style={{
                              marginTop: "12px",
                              paddingTop: "12px",
                              borderTop: "1px solid var(--border, #e2e8f0)",
                            }}
                          >
                            <div className="grid-2">
                              <div className="field">
                                <label>{isEn ? "Date" : "Tanggal"}</label>
                                <input
                                  type="date"
                                  required
                                  value={editVitalDate}
                                  onChange={(e) => setEditVitalDate(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Systolic BP (mmHg)" : "Sistolik (mmHg)"}</label>
                                <input
                                  type="number"
                                  value={editSystolic}
                                  onChange={(e) => setEditSystolic(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Diastolic BP (mmHg)" : "Diastolik (mmHg)"}</label>
                                <input
                                  type="number"
                                  value={editDiastolic}
                                  onChange={(e) => setEditDiastolic(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Heart rate (bpm)" : "Denyut nadi (bpm)"}</label>
                                <input
                                  type="number"
                                  value={editHeartRate}
                                  onChange={(e) => setEditHeartRate(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Weight (kg)" : "Berat badan (kg)"}</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editWeightKg}
                                  onChange={(e) => setEditWeightKg(e.target.value)}
                                  className="control"
                                />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Body temperature (°C)" : "Suhu tubuh (°C)"}</label>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={editTemperatureC}
                                  onChange={(e) => setEditTemperatureC(e.target.value)}
                                  className="control"
                                />
                              </div>
                            </div>
                            <div className="field">
                              <label>{isEn ? "Notes" : "Catatan"}</label>
                              <input
                                type="text"
                                value={editVitalNote}
                                onChange={(e) => setEditVitalNote(e.target.value)}
                                className="control"
                              />
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                              <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ padding: "6px 12px", fontSize: "13px" }}
                              >
                                {isEn ? "Save changes" : "Simpan perubahan"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {activeSection === "emergency" && (
          <>
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2
                    className="title-md"
                    style={{
                      marginBottom: "4px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <SectionIcon name="emergency" />
                    <span>
                      {isEn
                        ? "Emergency information & contact"
                        : "Informasi & kontak darurat"}
                    </span>
                  </h2>
                  <p className="muted">
                    {isEn
                      ? "Quick reference for urgent situations or sharing your health summary."
                      : "Ringkasan cepat untuk kondisi mendesak atau saat membagikan informasi kesehatan."}
                  </p>
                </div>
                <button type="button" onClick={handleCopySummary} className="btn btn-secondary">
                  {isEn ? "Copy summary" : "Salin ringkasan"}
                </button>
              </div>

              <form onSubmit={handleSaveEmergencyInfo}>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="bloodType">
                      {isEn ? "Blood type" : "Golongan darah"}
                    </label>
                    <select
                      id="bloodType"
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      className="control"
                    >
                      <option value="">{isEn ? "Not set" : "Belum dipilih"}</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="ecName">
                      {isEn ? "Emergency contact name" : "Nama kontak darurat"}
                    </label>
                    <input
                      id="ecName"
                      type="text"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      className="control"
                      placeholder={isEn ? "Parent / Guardian" : "Orang tua / Wali"}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ecPhone">
                      {isEn ? "Emergency contact phone" : "Nomor telepon darurat"}
                    </label>
                    <input
                      id="ecPhone"
                      type="text"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      className="control"
                      placeholder="0812-0000-0000"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="ecNotes">
                      {isEn ? "Important notes" : "Catatan penting"}
                    </label>
                    <input
                      id="ecNotes"
                      type="text"
                      value={emergencyNotes}
                      onChange={(e) => setEmergencyNotes(e.target.value)}
                      className="control"
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save emergency info" : "Simpan info darurat"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">
                {isEn ? "Quick health card" : "Kartu ringkasan kesehatan"}
              </h2>
              <div className="grid-2">
                <div className="stat-card">
                  <div className="stat-label">
                    {isEn ? "Blood type & Contact" : "Golongan Darah & Kontak"}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {bloodType || "-"} • {emergencyContactName || "-"} ({emergencyContactPhone || "-"})
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">
                    {isEn ? "Recorded allergies" : "Alergi tercatat"}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryAllergies.length
                      ? summaryAllergies
                          .map((a) => `${a.allergen_name} (${formatEmergencyLabel(a.severity, isEn)})`)
                          .join(", ")
                      : isEn
                      ? "None recorded"
                      : "Belum tercatat"}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">
                    {isEn ? "Recorded medications" : "Obat tercatat"}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryMeds.length
                      ? summaryMeds
                          .map((m) => `${m.medication_name} (${formatEmergencyLabel(m.status, isEn)})`)
                          .join(", ")
                      : isEn
                      ? "None recorded"
                      : "Belum tercatat"}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">
                    {isEn ? "Recorded conditions" : "Kondisi tercatat"}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryConditions.length
                      ? summaryConditions
                          .map((c) => `${c.condition_name} (${formatEmergencyLabel(c.status, isEn)})`)
                          .join(", ")
                      : isEn
                      ? "None recorded"
                      : "Belum tercatat"}
                  </div>
                </div>
              </div>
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
        title={
          isEn
            ? "Are you sure you want to delete your account?"
            : "Apakah benar-benar ingin menghapus akun?"
        }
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

      <ConfirmModal
        open={deleteAccountPasswordOpen}
        title={isEn ? "Verify password" : "Verifikasi password"}
        message={
          isEn
            ? "Enter your account password to permanently delete your account."
            : "Masukkan password akun Anda untuk menghapus akun secara permanen."
        }
        confirmLabel={isEn ? "Delete Account" : "Hapus Akun"}
        cancelLabel={isEn ? "Cancel" : "Batal"}
        busy={busyDelete}
        errorText={deleteAccountError}
        requirePassword={true}
        onConfirm={handleVerifyPasswordAndDeleteAccount}
        onCancel={() => {
          setDeleteAccountPasswordOpen(false);
          setDeleteAccountError("");
        }}
      />
    </div>
  );
}