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
import SmartAlert from "../../components/SmartAlert";
import ToastPopup from "../../components/ToastPopup";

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

function OutlineUserIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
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
  const [phoneNumber, setPhoneNumber] = useState("");
  const [nowClock, setNowClock] = useState(() => new Date());

  // Sidebar & menu profil
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null);
  const [viewProfileOpen, setViewProfileOpen] = useState(false);

  // Navigasi: home | history | documents | medications | allergies | conditions | vitals | emergency | settings
  const [activeSection, setActiveSection] = useState("home");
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

  // Dokumen
  const [docs, setDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [docSearch, setDocSearch] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("ALL");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState(null);

  // Tanda Vital Mandiri + Edit
  const [vitals, setVitals] = useState([]);
  const [vitalDate, setVitalDate] = useState(new Date().toISOString().slice(0, 10));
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
  const [visitDate, setVisitDate] = useState(new Date().toISOString().slice(0, 10));
  const [nextFollowUpDate, setNextFollowUpDate] = useState("");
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

    try {
      const rawTaken = localStorage.getItem("ss-med-taken");
      if (rawTaken) setTakenMap(JSON.parse(rawTaken));
      const rawRem = localStorage.getItem("ss-med-reminders");
      if (rawRem) setMedReminderMap(JSON.parse(rawRem));
    } catch {
      // ignore
    }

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

  function applyTheme(nextTheme) {
    setTheme(nextTheme);
    localStorage.setItem("ss-theme", nextTheme);
    if (nextTheme === "system") {
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
    } else {
      document.documentElement.setAttribute("data-theme", nextTheme);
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

  function handleChangeLang(next) {
    setLang(next);
    localStorage.setItem("ss-lang", next);
    window.dispatchEvent(new CustomEvent("ss-lang-change", { detail: next }));
    showToast(next === "en" ? "Language set to English." : "Bahasa diubah ke Indonesia.");
  }

  async function loadEmergencyAndSummaryData(uid) {
    setBloodType(localStorage.getItem(`ss-blood-${uid}`) || "");
    setEmergencyContactName(localStorage.getItem(`ss-ec-name-${uid}`) || "");
    setEmergencyContactPhone(localStorage.getItem(`ss-ec-phone-${uid}`) || "");
    setEmergencyNotes(localStorage.getItem(`ss-ec-notes-${uid}`) || "");

    const [aRes, mRes, cRes] = await Promise.all([
      listRecordsByType("allergies", uid),
      listRecordsByType("medications", uid),
      listRecordsByType("conditions", uid),
    ]);
    setSummaryAllergies(aRes.data || []);
    setSummaryMeds(mRes.data || []);
    setSummaryConditions(cRes.data || []);
  }

  async function loadVitalsData(uid) {
    let localList = [];
    try {
      const saved = localStorage.getItem(`ss-vitals-${uid}`);
      localList = saved ? JSON.parse(saved) : [];
    } catch {
      localList = [];
    }

    const localTimeById = {};
    for (const item of localList) {
      if (item?.id && item?.submitted_at) {
        localTimeById[item.id] = item.submitted_at;
      }
    }

    const { data, error } = await supabase
      .from("vital_signs")
      .select("*")
      .eq("user_id", uid)
      .order("recorded_date", { ascending: false });

    if (!error && Array.isArray(data)) {
      const merged = data.map((row) => ({
        ...row,
        submitted_at: row.submitted_at || row.created_at || localTimeById[row.id] || null,
      }));
      setVitals(merged);
      localStorage.setItem(`ss-vitals-${uid}`, JSON.stringify(merged));
      return;
    }

    setVitals(localList);
  }

  async function loadDashboardData(currentUser) {
    setErrorInfo(null);
    const savedPhone = localStorage.getItem(`ss-phone-${currentUser.id}`) || "";
    setPhoneNumber(savedPhone);
    setAvatarUrl(localStorage.getItem(`ss-avatar-${currentUser.id}`) || "");

    const savedNick = (localStorage.getItem(`ss-nickname-${currentUser.id}`) || "").trim();
    const wasAsked = localStorage.getItem(`ss-nickname-asked-${currentUser.id}`) === "1";
    if (savedNick) {
      setNickname(savedNick);
      setNicknameInput(savedNick);
      setNicknamePopupOpen(false);
    } else if (!wasAsked) {
      setNickname("");
      setNicknameInput("");
      setNicknamePopupOpen(true);
    }

    try {
      const savedFollow = localStorage.getItem(`ss-followup-${currentUser.id}`);
      if (savedFollow) setFollowUpMap(JSON.parse(savedFollow));
    } catch {
      // ignore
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

    const resolvedName =
      profileRes.data?.full_name || currentUser.user_metadata?.full_name || currentUser.email || "";
    const resolvedEmail = currentUser.email || "";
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

  function handleSaveNicknamePopup(e) {
    e.preventDefault();
    if (!user) return;
    const cleaned = nicknameInput.trim();
    if (!cleaned) return;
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

  function handleAvatarUpload(e) {
    if (!user) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAccountMessage(isEn ? "Please select an image file." : "Pilih file gambar.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAccountMessage(isEn ? "Max photo size is 2 MB." : "Ukuran foto maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        localStorage.setItem(`ss-avatar-${user.id}`, reader.result);
        showToast(isEn ? "Profile photo updated." : "Foto profil diperbarui.");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveAvatar() {
    if (!user) return;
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

    const { error: profErr } = await supabase
      .from("profiles")
      .update({ full_name: trimmedName, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    setSavingAccount(false);

    if (profErr) {
      setAccountMessage(isEn ? "Failed to update profile." : "Gagal memperbarui profil.");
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
    setEmailInputValue(editEmail || user?.email || "");
    setEmailModalOpen(true);
  }

  function handleSubmitEmailModal(e) {
    e.preventDefault();
    if (!user) return;
    const nextEmail = emailInputValue.trim();
    if (!nextEmail) return;
    if (nextEmail === (user.email || "")) {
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
    setNewPassword("");
    setConfirmPassword("");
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
      const { error: emailErr } = await supabase.auth.updateUser({ email: targetEmail });
      setSavingAccount(false);

      if (emailErr) {
        setPasswordPopupError(emailErr.message);
        return;
      }

      setEditEmail(targetEmail);
      setPendingVerificationEmail(targetEmail);
      setInitialAccountSnapshot((prev) => ({ ...prev, email: targetEmail }));
      setPasswordPopupOpen(false);
      setConfirmPasswordInput("");
      setPendingSecurityAction(null);
      showToast(
        isEn
          ? `Verification sent to ${targetEmail}.`
          : `Verifikasi dikirim ke ${targetEmail}.`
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
        visit_date: visitDate,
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
      const nextMap = { ...followUpMap, [inserted.id]: nextFollowUpDate };
      setFollowUpMap(nextMap);
      localStorage.setItem(`ss-followup-${user.id}`, JSON.stringify(nextMap));
    }

    setFacilityName("");
    setReason("");
    setSummary("");
    setNextFollowUpDate("");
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
        solution: isEn ? "Check your form fields and try again." : "Periksa kembali isian form lalu coba lagi.",
        isSystemError: true,
      });
      return;
    }

    if (activeSection === "medications" && created?.id && reminderTime) {
      const nextRem = { ...medReminderMap, [created.id]: reminderTime };
      setMedReminderMap(nextRem);
      localStorage.setItem("ss-med-reminders", JSON.stringify(nextRem));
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
    } else if (activeSection === "allergies") {
      setEditTitleValue(item.allergen_name || "");
      setEditStatusOrSeverity(item.severity || "unknown");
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
      const nextRem = { ...medReminderMap, [item.id]: editReminderValue };
      setMedReminderMap(nextRem);
      localStorage.setItem("ss-med-reminders", JSON.stringify(nextRem));
    } else if (activeSection === "allergies") {
      updateFields.allergen_name = cleanedTitle;
      updateFields.severity = editStatusOrSeverity;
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

    setEditingRecordId(null);
    showToast(isEn ? "Entry updated." : "Catatan diperbarui.");
    await Promise.all([loadSectionData(activeSection, user.id), loadDashboardData(user)]);
  }

  async function handleAddVital(e) {
    e.preventDefault();
    if (!user) return;

    const submittedAt = new Date().toISOString();
    const newEntry = {
      id: `vital-${Date.now()}`,
      user_id: user.id,
      recorded_date: vitalDate,
      submitted_at: submittedAt,
      systolic: systolic ? Number(systolic) : null,
      diastolic: diastolic ? Number(diastolic) : null,
      heart_rate: heartRate ? Number(heartRate) : null,
      weight_kg: weightKg ? Number(weightKg) : null,
      temperature_c: temperatureC ? Number(temperatureC) : null,
      notes: vitalNote.trim() || null,
    };

    if (supabase) {
      const { data: inserted } = await supabase
        .from("vital_signs")
        .insert({
          user_id: user.id,
          recorded_date: vitalDate,
          systolic: newEntry.systolic,
          diastolic: newEntry.diastolic,
          heart_rate: newEntry.heart_rate,
          weight_kg: newEntry.weight_kg,
          temperature_c: newEntry.temperature_c,
          notes: newEntry.notes,
        })
        .select("*")
        .maybeSingle();
      if (inserted?.id) newEntry.id = inserted.id;
    }

    const updated = [newEntry, ...vitals];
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
    setEditVitalDate(v.recorded_date || new Date().toISOString().slice(0, 10));
    setEditSystolic(v.systolic != null ? String(v.systolic) : "");
    setEditDiastolic(v.diastolic != null ? String(v.diastolic) : "");
    setEditHeartRate(v.heart_rate != null ? String(v.heart_rate) : "");
    setEditWeightKg(v.weight_kg != null ? String(v.weight_kg) : "");
    setEditTemperatureC(v.temperature_c != null ? String(v.temperature_c) : "");
    setEditVitalNote(v.notes || "");
  }

  async function handleSaveEditedVital(e, vitalId) {
    e.preventDefault();
    if (!user) return;
    const updatedFields = {
      recorded_date: editVitalDate,
      systolic: editSystolic ? Number(editSystolic) : null,
      diastolic: editDiastolic ? Number(editDiastolic) : null,
      heart_rate: editHeartRate ? Number(editHeartRate) : null,
      weight_kg: editWeightKg ? Number(editWeightKg) : null,
      temperature_c: editTemperatureC ? Number(editTemperatureC) : null,
      notes: editVitalNote.trim() || null,
    };

    if (supabase && !String(vitalId).startsWith("vital-")) {
      await supabase
        .from("vital_signs")
        .update(updatedFields)
        .eq("id", vitalId)
        .eq("user_id", user.id);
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
    if (!user) return;
    if (supabase) {
      await supabase.from("vital_signs").delete().eq("id", vitalId).eq("user_id", user.id);
    }
    const updated = vitals.filter((v) => v.id !== vitalId);
    setVitals(updated);
    localStorage.setItem(`ss-vitals-${user.id}`, JSON.stringify(updated));
    showToast(isEn ? "Vital entry removed." : "Catatan tanda vital dihapus.");
  }

  function handleSaveEmergencyInfo(e) {
    e.preventDefault();
    if (!user) return;
    localStorage.setItem(`ss-blood-${user.id}`, bloodType);
    localStorage.setItem(`ss-ec-name-${user.id}`, emergencyContactName.trim());
    localStorage.setItem(`ss-ec-phone-${user.id}`, emergencyContactPhone.trim());
    localStorage.setItem(`ss-ec-notes-${user.id}`, emergencyNotes.trim());
    showToast(isEn ? "Emergency summary updated." : "Ringkasan darurat diperbarui.");
  }

  function buildEmergencySummaryText() {
    if (isEn) {
      const lines = [
        "SEHAT SAKU — EMERGENCY SUMMARY",
        `Name: ${nickname || profileName || "-"}`,
        `Email: ${user?.email || "-"}`,
        `Blood Type: ${bloodType || "-"}`,
        `Emergency Contact: ${emergencyContactName || "-"} (${emergencyContactPhone || "-"})`,
        `Emergency Notes: ${emergencyNotes || "-"}`,
        "",
        "ALLERGIES:",
        ...(summaryAllergies.length
          ? summaryAllergies.map((a) => `- ${a.allergen_name} (${a.severity || "unknown"})`)
          : ["- None recorded"]),
        "",
        "MEDICATIONS:",
        ...(summaryMeds.length
          ? summaryMeds.map(
              (m) =>
                `- ${m.medication_name} (${m.status || "unknown"})${
                  medReminderMap[m.id] ? ` [Reminder: ${medReminderMap[m.id]}]` : ""
                }`
            )
          : ["- None recorded"]),
        "",
        "HEALTH CONDITIONS:",
        ...(summaryConditions.length
          ? summaryConditions.map((c) => `- ${c.condition_name} (${c.status || "unknown"})`)
          : ["- None recorded"]),
      ];
      return lines.join("\n");
    }

    const lines = [
      "SEHAT SAKU — RINGKASAN DARURAT",
      `Nama: ${nickname || profileName || "-"}`,
      `Email: ${user?.email || "-"}`,
      `Golongan Darah: ${bloodType || "-"}`,
      `Kontak Darurat: ${emergencyContactName || "-"} (${emergencyContactPhone || "-"})`,
      `Catatan Darurat: ${emergencyNotes || "-"}`,
      "",
      "ALERGI:",
      ...(summaryAllergies.length
        ? summaryAllergies.map((a) => `- ${a.allergen_name} (${a.severity || "unknown"})`)
        : ["- Belum tercatat"]),
      "",
      "OBAT TERCATAT:",
      ...(summaryMeds.length
        ? summaryMeds.map(
            (m) =>
              `- ${m.medication_name} (${m.status || "unknown"})${
                medReminderMap[m.id] ? ` [Pengingat: ${medReminderMap[m.id]}]` : ""
              }`
          )
        : ["- Belum tercatat"]),
      "",
      "KONDISI KESEHATAN:",
      ...(summaryConditions.length
        ? summaryConditions.map((c) => `- ${c.condition_name} (${c.status || "unknown"})`)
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
      showToast(isEn ? "Unable to copy automatically." : "Tidak dapat menyalin otomatis.", "error");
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
          : "Password tidak sesuai. Silakan coba lagi."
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
    localStorage.removeItem(`ss-vitals-${user.id}`);
    localStorage.removeItem(`ss-followup-${user.id}`);
    localStorage.removeItem(`ss-nickname-${user.id}`);
    localStorage.removeItem(`ss-nickname-asked-${user.id}`);
    localStorage.removeItem(`ss-avatar-${user.id}`);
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

      {/* Popup Ubah Email */}
      {emailModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changeEmailModalTitle"
          data-custom-blurred="1"
          onClick={() => setEmailModalOpen(false)}
          style={{
            ...modalBackdropStyle,
            zIndex: 135,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "420px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="changeEmailModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Change Email" : "Ubah Email"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={() => setEmailModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {isEn
                ? "Enter your new email address. We will ask for your current password before sending verification."
                : "Masukkan alamat email baru. Kami akan meminta kata sandi saat ini sebelum mengirim verifikasi."}
            </p>

            <form onSubmit={handleSubmitEmailModal}>
              <div className="field">
                <label htmlFor="modalNewEmail">Email</label>
                <input
                  id="modalNewEmail"
                  type="email"
                  required
                  autoFocus
                  value={emailInputValue}
                  onChange={(e) => setEmailInputValue(e.target.value)}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(false)}
                  className="btn btn-secondary"
                >
                  {isEn ? "Cancel" : "Batal"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Continue" : "Lanjutkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Ubah Kata Sandi */}
      {passwordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="changePasswordModalTitle"
          data-custom-blurred="1"
          onClick={() => setPasswordModalOpen(false)}
          style={{
            ...modalBackdropStyle,
            zIndex: 135,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "420px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="changePasswordModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Change Password" : "Ubah Kata Sandi"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={() => setPasswordModalOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {isEn
                ? "Use a combination of letters and numbers, at least 8 characters."
                : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."}
            </p>

            <form onSubmit={handleSubmitPasswordModal}>
              <div className="field">
                <label htmlFor="modalNewPassword">
                  {isEn ? "New Password" : "Kata Sandi Baru"}
                </label>
                <input
                  id="modalNewPassword"
                  type="password"
                  required
                  autoFocus
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={isEn ? "At least 8 characters" : "Minimal 8 karakter"}
                  className="control"
                />
              </div>
              <div className="field">
                <label htmlFor="modalConfirmPassword">
                  {isEn ? "Confirm New Password" : "Konfirmasi Kata Sandi Baru"}
                </label>
                <input
                  id="modalConfirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={isEn ? "Repeat new password" : "Ulangi kata sandi baru"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="btn btn-secondary"
                >
                  {isEn ? "Cancel" : "Batal"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Continue" : "Lanjutkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup Confirm Password saat mengganti email / kata sandi */}
      {passwordPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirmPasswordModalTitle"
          data-custom-blurred="1"
          onClick={() => {
            setPasswordPopupOpen(false);
            setPasswordPopupError("");
            setPendingSecurityAction(null);
          }}
          style={{
            ...modalBackdropStyle,
            zIndex: 140,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "400px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <h2 id="confirmPasswordModalTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "Confirm Password" : "Konfirmasi Kata Sandi"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={() => {
                  setPasswordPopupOpen(false);
                  setPasswordPopupError("");
                  setPendingSecurityAction(null);
                }}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink)",
                  fontSize: "18px",
                  lineHeight: 1,
                  cursor: "pointer",
                  padding: "4px 6px",
                  borderRadius: "6px",
                }}
              >
                ✕
              </button>
            </div>

            <p className="muted" style={{ marginBottom: "12px" }}>
              {pendingSecurityAction?.type === "email"
                ? isEn
                  ? "Enter your current password before sending verification to your new email."
                  : "Masukkan kata sandi saat ini sebelum mengirim verifikasi ke email baru."
                : isEn
                ? "Enter your current password to save your new password."
                : "Masukkan kata sandi saat ini untuk menyimpan kata sandi baru."}
            </p>

            {passwordPopupError && (
              <div
                style={{
                  marginBottom: "10px",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(220, 38, 38, 0.14)",
                  color: "#dc2626",
                  fontSize: "12px",
                }}
              >
                {passwordPopupError}
              </div>
            )}

            <form onSubmit={handleConfirmPasswordPopupSubmit}>
              <div className="field">
                <input
                  type="password"
                  required
                  autoFocus
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder={isEn ? "Current password" : "Kata sandi saat ini"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button type="submit" disabled={savingAccount} className="btn btn-primary">
                  {savingAccount
                    ? isEn
                      ? "Saving..."
                      : "Menyimpan..."
                    : isEn
                    ? "Verify & Save"
                    : "Verifikasi & Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Popup menanyakan panggilan setelah daftar akun */}
      {nicknamePopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="nicknameModalTitle"
          data-custom-blurred="1"
          onClick={handleCloseNicknamePopup}
          style={{
            ...modalBackdropStyle,
            zIndex: 120,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "400px",
              margin: 0,
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <h2 id="nicknameModalTitle" className="title-md" style={{ marginBottom: "6px" }}>
              {isEn ? "What would you like to be called?" : "Ingin dipanggil apa?"}
            </h2>
            <p className="muted" style={{ marginBottom: "14px" }}>
              {isEn
                ? "Used to greet you on your home screen."
                : "Dipakai untuk menyapa Anda di beranda."}
            </p>
            <form onSubmit={handleSaveNicknamePopup}>
              <div className="field">
                <input
                  type="text"
                  required
                  autoFocus
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder={isEn ? "Enter nickname" : "Masukkan nama panggilan"}
                  className="control"
                />
              </div>
              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                <button type="button" onClick={handleCloseNicknamePopup} className="btn btn-secondary">
                  {isEn ? "Later" : "Nanti"}
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal View Profile */}
      {viewProfileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="viewProfileTitle"
          data-custom-blurred="1"
          onClick={() => setViewProfileOpen(false)}
          style={{
            ...modalBackdropStyle,
            zIndex: 130,
          }}
        >
          <div
            className="panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "460px",
              margin: 0,
              borderRadius: "18px",
              backgroundColor: popupSurface,
              border: `1px solid ${popupBorder}`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "14px",
                paddingBottom: "12px",
                borderBottom: `1px solid ${popupBorder}`,
              }}
            >
              <h2 id="viewProfileTitle" className="title-md" style={{ margin: 0 }}>
                {isEn ? "View Profile" : "Lihat Profil"}
              </h2>
              <button
                type="button"
                aria-label={isEn ? "Close" : "Tutup"}
                onClick={() => setViewProfileOpen(false)}
                className="btn btn-secondary"
                style={{ padding: "5px 10px", fontSize: "12px" }}
              >
                ✕
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                padding: "12px",
                borderRadius: "12px",
                backgroundColor: popupHover,
                marginBottom: "14px",
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={callName}
                  style={{
                    width: "58px",
                    height: "58px",
                    borderRadius: "9999px",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    width: "58px",
                    height: "58px",
                    borderRadius: "9999px",
                    backgroundColor: popupSurface,
                    border: `1px solid ${popupBorder}`,
                    color: "var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <OutlineUserIcon size={24} />
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: "15px" }}>{profileName || "-"}</div>
                <div className="visit-meta">{user?.email || "-"}</div>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                  <label
                    className="btn btn-secondary"
                    style={{ padding: "4px 10px", fontSize: "12px", cursor: "pointer" }}
                  >
                    <span>{isEn ? "Change photo" : "Ubah foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                  {avatarUrl && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="btn btn-secondary"
                      style={{ padding: "4px 10px", fontSize: "12px" }}
                    >
                      {isEn ? "Remove" : "Hapus"}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid-2" style={{ marginBottom: "14px" }}>
              <div className="stat-card">
                <div className="stat-label">{isEn ? "Nickname" : "Nama Panggilan"}</div>
                <div style={{ fontWeight: 600, marginTop: "4px" }}>{nickname || "-"}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">{isEn ? "Phone Number" : "No. Telepon"}</div>
                <div style={{ fontWeight: 600, marginTop: "4px" }}>{phoneNumber || "-"}</div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
              <button
                type="button"
                onClick={() => {
                  setViewProfileOpen(false);
                  openSettingsSection("account");
                }}
                className="btn btn-primary"
              >
                {isEn ? "Edit in Settings" : "Ubah di Pengaturan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Area luar popup profil TANPA blur */}
      {profileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => {
            setProfileMenuOpen(false);
            setHoveredMenuItem(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "transparent",
            zIndex: 110,
          }}
        />
      )}

      {/* Sidebar normal */}
      <aside
        className="sidebar"
        aria-label={isEn ? "Dashboard navigation" : "Navigasi dashboard"}
        style={{
          position: "relative",
          width: sidebarCollapsed ? "64px" : "248px",
          minWidth: sidebarCollapsed ? "64px" : "248px",
          padding: sidebarCollapsed ? "12px 8px" : "12px",
          alignItems: sidebarCollapsed ? "center" : "stretch",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ width: "100%" }}>
          <div
            style={{
              display: "flex",
              justifyContent: sidebarCollapsed ? "center" : "flex-start",
              marginBottom: "8px",
            }}
          >
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              title={sidebarToggleHint}
              aria-label={sidebarToggleHint}
              className="btn btn-secondary"
              style={{
                padding: "6px 8px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="9" y1="4" x2="9" y2="20" />
              </svg>
            </button>
          </div>

          <nav
            className="sidebar-nav"
            style={{
              gap: "4px",
              alignItems: sidebarCollapsed ? "center" : "stretch",
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => handleSelectSection(item.key)}
                className={
                  activeSection === item.key ? "sidebar-link sidebar-link-active" : "sidebar-link"
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarCollapsed ? "center" : "flex-start",
                  gap: sidebarCollapsed ? 0 : "10px",
                  width: sidebarCollapsed ? "40px" : "100%",
                  padding: sidebarCollapsed ? "7px" : "8px 10px",
                  margin: 0,
                  textAlign: "left",
                }}
              >
                <SectionIcon name={item.key} />
                {!sidebarCollapsed && <span style={{ textAlign: "left", flex: 1 }}>{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Blok profil di bawah */}
        <div style={{ width: "100%", marginTop: "12px" }}>
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="menu"
            className="sidebar-user"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarCollapsed ? "center" : "space-between",
              gap: sidebarCollapsed ? 0 : "10px",
              background: profileMenuOpen ? popupHover : "transparent",
              border: `1px solid ${popupBorder}`,
              borderRadius: "12px",
              padding: sidebarCollapsed ? "6px 4px" : "8px 10px",
              margin: 0,
              cursor: "pointer",
              textAlign: "left",
              color: "var(--ink)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: sidebarCollapsed ? 0 : "10px",
                minWidth: 0,
                flex: sidebarCollapsed ? undefined : 1,
              }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={profileName || callName}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "9999px",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  aria-hidden="true"
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "9999px",
                    backgroundColor: popupSurface,
                    border: `1px solid ${popupBorder}`,
                    color: "var(--ink)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <OutlineUserIcon size={16} />
                </div>
              )}

              {!sidebarCollapsed && (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "var(--ink)",
                      fontSize: "13px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {profileName || nickname || user?.email}
                  </div>
                  <div
                    className="visit-meta"
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {user?.email}
                  </div>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <span aria-hidden="true" style={{ fontSize: "11px", opacity: 0.7, flexShrink: 0 }}>
                ⇅
              </span>
            )}
          </button>
        </div>

        {/* Popup menu profil saat diklik */}
        {profileMenuOpen && (
          <div
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              bottom: "68px",
              left: sidebarCollapsed ? "72px" : "16px",
              width: "232px",
              backgroundColor: popupSurface,
              color: "var(--ink)",
              border: `1px solid ${popupBorder}`,
              borderRadius: "12px",
              padding: "6px",
              boxShadow: "0 14px 32px rgba(0, 0, 0, 0.2)",
              zIndex: 115,
              fontSize: "13px",
            }}
          >
            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => setHoveredMenuItem("profile")}
              onMouseLeave={() => setHoveredMenuItem(null)}
              onClick={openViewProfileModal}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: hoveredMenuItem === "profile" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <OutlineUserIcon size={15} />
              <span>View Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => setHoveredMenuItem("settings")}
              onMouseLeave={() => setHoveredMenuItem(null)}
              onClick={() => openSettingsSection("account")}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                backgroundColor: hoveredMenuItem === "settings" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <SectionIcon name="settings" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onMouseEnter={() => setHoveredMenuItem("logout")}
              onMouseLeave={() => setHoveredMenuItem(null)}
              onClick={handleLogout}
              style={{
                width: "100%",
                padding: "9px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: hoveredMenuItem === "logout" ? popupHover : "transparent",
                border: "none",
                borderRadius: "8px",
                color: "inherit",
                cursor: "pointer",
                textAlign: "left",
                transition: "background-color 0.15s ease",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                <span aria-hidden="true">↪</span>
                <span>Logout</span>
              </span>
              <span className="visit-meta" style={{ fontSize: "11px" }}>
                v1.0
              </span>
            </button>
          </div>
        )}
      </aside>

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

        {/* Halaman Settings (Account & Accessibility) */}
        {activeSection === "settings" && (
          <div className="panel">
            <div
              role="tablist"
              aria-label="Settings tabs"
              style={{
                display: "flex",
                gap: "20px",
                borderBottom: "1px solid var(--border, #e2e8f0)",
                marginBottom: "20px",
              }}
            >
              {[
                { key: "account", label: "Account" },
                { key: "accessibility", label: "Accessibility" },
              ].map((tab) => {
                const active = settingsTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSettingsTab(tab.key)}
                    style={{
                      padding: "10px 2px",
                      background: "transparent",
                      border: "none",
                      borderBottom: active
                        ? "2px solid var(--ink)"
                        : "2px solid transparent",
                      color: active ? "var(--ink)" : "var(--muted, #64748b)",
                      fontWeight: active ? 600 : 500,
                      fontSize: "14px",
                      cursor: "pointer",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {settingsTab === "account" && (
              <>
                {accountMessage && (
                  <div
                    style={{
                      marginBottom: "14px",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      backgroundColor: "rgba(220, 38, 38, 0.12)",
                      color: "#dc2626",
                      fontSize: "13px",
                    }}
                  >
                    {accountMessage}
                  </div>
                )}

                {pendingVerificationEmail && (
                  <div
                    style={{
                      marginBottom: "14px",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      backgroundColor: popupHover,
                      border: `1px solid ${popupBorder}`,
                      fontSize: "13px",
                    }}
                  >
                    {isEn
                      ? `Pending verification sent to ${pendingVerificationEmail}. Please check your new email inbox to confirm.`
                      : `Menunggu konfirmasi ke email baru (${pendingVerificationEmail}). Silakan cek kotak masuk email baru Anda.`}
                  </div>
                )}

                {/* Blok Data Akun */}
                <form onSubmit={handleSaveAccountData}>
                  <h2 className="title-md" style={{ marginBottom: "4px" }}>
                    {isEn ? "Account data" : "Data akun"}
                  </h2>
                  <p className="muted" style={{ marginBottom: "16px" }}>
                    {isEn
                      ? "Your name and nickname appear on the home screen and application."
                      : "Nama dan panggilan Anda ditampilkan di beranda dan di aplikasi."}
                  </p>

                  <div className="field">
                    <label htmlFor="setFullName">
                      {isEn ? "Full name (required)" : "Nama lengkap (wajib)"}
                    </label>
                    <input
                      id="setFullName"
                      type="text"
                      required
                      value={editFullName}
                      onChange={(e) => setEditFullName(e.target.value)}
                      className="control"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="setNickname">
                      {isEn ? "Nickname (optional)" : "Nama panggilan (opsional)"}
                    </label>
                    <input
                      id="setNickname"
                      type="text"
                      value={editNickname}
                      onChange={(e) => setEditNickname(e.target.value)}
                      placeholder={isEn ? "How should we greet you?" : "Bagaimana kami menyapa Anda?"}
                      className="control"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="setPhone">
                      {isEn ? "Phone number (optional)" : "Nomor telepon (opsional)"}
                    </label>
                    <input
                      id="setPhone"
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="0812-3456-7890"
                      className="control"
                    />
                    <div className="visit-meta" style={{ marginTop: "6px" }}>
                      {isEn ? "Only visible to you." : "Hanya dapat dilihat oleh Anda."}
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-start" }}>
                    <button
                      type="submit"
                      disabled={savingAccount || !hasAccountDataChanges}
                      className="btn btn-primary"
                      style={{
                        opacity: savingAccount || !hasAccountDataChanges ? 0.55 : 1,
                        cursor: savingAccount || !hasAccountDataChanges ? "not-allowed" : "pointer",
                      }}
                    >
                      {savingAccount
                        ? isEn
                          ? "Saving..."
                          : "Menyimpan..."
                        : isEn
                        ? "Save Changes"
                        : "Simpan Perubahan"}
                    </button>
                  </div>
                </form>

                {/* Blok Email */}
                <div
                  style={{
                    marginTop: "24px",
                    paddingTop: "20px",
                    borderTop: "1px solid var(--border, #e2e8f0)",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "15px" }}>Email</div>
                    <div className="muted" style={{ marginTop: "4px", marginBottom: "12px" }}>
                      {editEmail || user?.email || "-"}
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenEmailModal}
                      className="btn btn-secondary"
                    >
                      {isEn ? "Change email" : "Ubah email"}
                    </button>
                  </div>

                  <span
                    className="badge"
                    style={{
                      padding: "5px 10px",
                      fontSize: "12px",
                    }}
                  >
                    {pendingVerificationEmail
                      ? isEn
                        ? "Pending verification"
                        : "Menunggu verifikasi"
                      : isEn
                      ? "✓ Verified"
                      : "✓ Terverifikasi"}
                  </span>
                </div>

                {/* Blok Kata Sandi */}
                <div
                  style={{
                    marginTop: "24px",
                    paddingTop: "20px",
                    borderTop: "1px solid var(--border, #e2e8f0)",
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "15px" }}>
                    {isEn ? "Password" : "Kata sandi"}
                  </div>
                  <p className="muted" style={{ marginTop: "4px", marginBottom: "12px" }}>
                    {isEn
                      ? "Use a combination of letters and numbers, at least 8 characters."
                      : "Gunakan kombinasi huruf dan angka, minimal 8 karakter."}
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenPasswordModal}
                    className="btn btn-secondary"
                  >
                    {isEn ? "Change password" : "Ubah kata sandi"}
                  </button>
                </div>

                {/* Blok Hapus Akun */}
                <div
                  style={{
                    marginTop: "24px",
                    paddingTop: "20px",
                    borderTop: "1px solid var(--border, #e2e8f0)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "14px" }}>
                      {isEn ? "Delete Account" : "Hapus Akun"}
                    </div>
                    <div className="visit-meta">
                      {isEn
                        ? "Permanently remove your account and all saved records."
                        : "Hapus akun dan seluruh catatan Anda secara permanen."}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteAccountConfirmOpen(true)}
                    className="btn btn-danger"
                  >
                    {isEn ? "Delete Account" : "Hapus Akun"}
                  </button>
                </div>
              </>
            )}

            {settingsTab === "accessibility" && (
              <div className="grid-2">
                <div className="stat-card">
                  <div className="stat-label" style={{ marginBottom: "8px" }}>
                    {isEn ? "Theme" : "Tema"}
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {[
                      { key: "system", label: isEn ? "System" : "Sistem" },
                      { key: "light", label: isEn ? "Light" : "Terang" },
                      { key: "dark", label: isEn ? "Dark" : "Gelap" },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => applyTheme(opt.key)}
                        className={theme === opt.key ? "btn btn-primary" : "btn btn-secondary"}
                        style={{ padding: "6px 12px", fontSize: "13px" }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label" style={{ marginBottom: "8px" }}>
                    {isEn ? "Language" : "Bahasa"}
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => handleChangeLang("id")}
                      className={lang === "id" ? "btn btn-primary" : "btn btn-secondary"}
                      style={{ padding: "6px 12px", fontSize: "13px" }}
                    >
                      Indonesia
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChangeLang("en")}
                      className={lang === "en" ? "btn btn-primary" : "btn btn-secondary"}
                      style={{ padding: "6px 12px", fontSize: "13px" }}
                    >
                      English
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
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
                    {isEn ? "Next follow-up date (optional)" : "Tanggal kontrol berikutnya (opsional)"}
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
                      <div className="visit-title">3. {isEn ? "Log medications, vitals, or emergency info" : "Catat obat, tanda vital, atau info darurat"}</div>
                      <div className="visit-meta">{isEn ? "Keep personal notes organized." : "Tambahkan jika Anda ingin menyimpannya."}</div>
                    </div>
                    <button type="button" onClick={() => handleSelectSection("emergency")} className="btn btn-secondary">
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
                    <button type="button" onClick={() => handleSelectSection("history")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <SectionIcon name="history" />
                        <span>{isEn ? "View health history" : "Lihat riwayat kesehatan"}</span>
                      </span>
                      <span>›</span>
                    </button>
                    <button type="button" onClick={() => handleSelectSection("vitals")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
                        <SectionIcon name="vitals" />
                        <span>{isEn ? "Log vital signs" : "Catat tanda vital"}</span>
                      </span>
                      <span>›</span>
                    </button>
                    <button type="button" onClick={() => handleSelectSection("emergency")} className="visit-row" style={{ width: "100%", textAlign: "left" }}>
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
                  <div className="stat-label">{isEn ? "Next follow-up" : "Tanggal kontrol berikutnya"}</div>
                  <div style={{ fontWeight: 600 }}>{followUpMap[selectedVisit.id] || "-"}</div>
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
                    <div className="field">
                      <label htmlFor="dReminderTime">{isEn ? "Daily reminder time" : "Jam pengingat harian"}</label>
                      <input id="dReminderTime" type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} className="control" />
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
                    const isEditing = editingRecordId === item.id;

                    return (
                      <div key={item.id} className="visit-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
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
                              onClick={() => (isEditing ? setEditingRecordId(null) : startEditRecord(item))}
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
                              onClick={() => setDeleteTarget({ ...item, kind: activeSection, label: titleText })}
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
                                <label>{activeSection === "allergies" ? (isEn ? "Level" : "Tingkat") : (isEn ? "Status" : "Status")}</label>
                                {activeSection === "medications" && (
                                  <select
                                    value={editStatusOrSeverity}
                                    onChange={(e) => setEditStatusOrSeverity(e.target.value)}
                                    className="control"
                                  >
                                    <option value="taking">{isEn ? "In use" : "Sedang digunakan"}</option>
                                    <option value="stopped">{isEn ? "Stopped" : "Dihentikan"}</option>
                                    <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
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
                                    <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                                  </select>
                                )}
                                {activeSection === "conditions" && (
                                  <select
                                    value={editStatusOrSeverity}
                                    onChange={(e) => setEditStatusOrSeverity(e.target.value)}
                                    className="control"
                                  >
                                    <option value="active">{isEn ? "Active" : "Aktif"}</option>
                                    <option value="resolved">{isEn ? "Resolved" : "Selesai"}</option>
                                    <option value="unknown">{isEn ? "Unknown" : "Tidak diketahui"}</option>
                                  </select>
                                )}
                              </div>
                              {activeSection === "medications" && (
                                <div className="field">
                                  <label>{isEn ? "Daily reminder time" : "Jam pengingat harian"}</label>
                                  <input
                                    type="time"
                                    value={editReminderValue}
                                    onChange={(e) => setEditReminderValue(e.target.value)}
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
                              <button type="submit" className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "13px" }}>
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
              <h2 className="title-md" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <SectionIcon name="vitals" />
                <span>{isEn ? "Record vital signs" : "Catat tanda vital mandiri"}</span>
              </h2>
              <form onSubmit={handleAddVital}>
                <div className="grid-2">
                  <div className="field">
                    <label htmlFor="vitalDate">{isEn ? "Date" : "Tanggal"}</label>
                    <input id="vitalDate" type="date" required value={vitalDate} onChange={(e) => setVitalDate(e.target.value)} className="control" />
                  </div>
                  <div className="field">
                    <label htmlFor="systolic">{isEn ? "Systolic BP (mmHg)" : "Tekanan darah sistolik (mmHg)"}</label>
                    <input id="systolic" type="number" min="50" max="260" value={systolic} onChange={(e) => setSystolic(e.target.value)} className="control" placeholder="120" />
                  </div>
                  <div className="field">
                    <label htmlFor="diastolic">{isEn ? "Diastolic BP (mmHg)" : "Tekanan darah diastolik (mmHg)"}</label>
                    <input id="diastolic" type="number" min="30" max="160" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} className="control" placeholder="80" />
                  </div>
                  <div className="field">
                    <label htmlFor="heartRate">{isEn ? "Heart rate (bpm)" : "Denyut nadi (bpm)"}</label>
                    <input id="heartRate" type="number" min="30" max="220" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} className="control" placeholder="72" />
                  </div>
                  <div className="field">
                    <label htmlFor="weightKg">{isEn ? "Weight (kg)" : "Berat badan (kg)"}</label>
                    <input id="weightKg" type="number" step="0.1" min="1" max="350" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="control" placeholder="58.5" />
                  </div>
                  <div className="field">
                    <label htmlFor="temperatureC">{isEn ? "Body temperature (°C)" : "Suhu tubuh (°C)"}</label>
                    <input id="temperatureC" type="number" step="0.1" min="32" max="43" value={temperatureC} onChange={(e) => setTemperatureC(e.target.value)} className="control" placeholder="36.6" />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="vitalNote">{isEn ? "Notes (optional)" : "Catatan (opsional)"}</label>
                  <input id="vitalNote" type="text" value={vitalNote} onChange={(e) => setVitalNote(e.target.value)} className="control" placeholder={isEn ? "Measured in the morning" : "Diukur pagi hari"} />
                </div>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save measurement" : "Simpan tanda vital"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">{isEn ? "Measurement history" : "Riwayat pengukuran"}</h2>
              {vitals.length === 0 ? (
                <div className="empty-box">{isEn ? "No vital measurements recorded yet." : "Belum ada catatan tanda vital."}</div>
              ) : (
                <div className="visit-list">
                  {vitals.map((v) => {
                    const submitClock = formatSubmitTime(v.submitted_at || v.created_at, lang);
                    const isEditing = editingVitalId === v.id;
                    return (
                      <div key={v.id} className="visit-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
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
                                v.temperature_c ? `${isEn ? "Temp" : "Suhu"}: ${v.temperature_c} °C` : "",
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
                                <input type="date" required value={editVitalDate} onChange={(e) => setEditVitalDate(e.target.value)} className="control" />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Systolic BP (mmHg)" : "Sistolik (mmHg)"}</label>
                                <input type="number" value={editSystolic} onChange={(e) => setEditSystolic(e.target.value)} className="control" />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Diastolic BP (mmHg)" : "Diastolik (mmHg)"}</label>
                                <input type="number" value={editDiastolic} onChange={(e) => setEditDiastolic(e.target.value)} className="control" />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Heart rate (bpm)" : "Denyut nadi (bpm)"}</label>
                                <input type="number" value={editHeartRate} onChange={(e) => setEditHeartRate(e.target.value)} className="control" />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Weight (kg)" : "Berat badan (kg)"}</label>
                                <input type="number" step="0.1" value={editWeightKg} onChange={(e) => setEditWeightKg(e.target.value)} className="control" />
                              </div>
                              <div className="field">
                                <label>{isEn ? "Body temperature (°C)" : "Suhu tubuh (°C)"}</label>
                                <input type="number" step="0.1" value={editTemperatureC} onChange={(e) => setEditTemperatureC(e.target.value)} className="control" />
                              </div>
                            </div>
                            <div className="field">
                              <label>{isEn ? "Notes" : "Catatan"}</label>
                              <input type="text" value={editVitalNote} onChange={(e) => setEditVitalNote(e.target.value)} className="control" />
                            </div>
                            <div style={{ display: "flex", justifyContent: "flex-end" }}>
                              <button type="submit" className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "13px" }}>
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
                  <h2 className="title-md" style={{ marginBottom: "4px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <SectionIcon name="emergency" />
                    <span>{isEn ? "Emergency information & contact" : "Informasi & kontak darurat"}</span>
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
                    <label htmlFor="bloodType">{isEn ? "Blood type" : "Golongan darah"}</label>
                    <select id="bloodType" value={bloodType} onChange={(e) => setBloodType(e.target.value)} className="control">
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
                    <label htmlFor="ecName">{isEn ? "Emergency contact name" : "Nama kontak darurat"}</label>
                    <input id="ecName" type="text" value={emergencyContactName} onChange={(e) => setEmergencyContactName(e.target.value)} className="control" placeholder={isEn ? "Parent / Guardian" : "Orang tua / Wali"} />
                  </div>
                  <div className="field">
                    <label htmlFor="ecPhone">{isEn ? "Emergency contact phone" : "Nomor telepon darurat"}</label>
                    <input id="ecPhone" type="text" value={emergencyContactPhone} onChange={(e) => setEmergencyContactPhone(e.target.value)} className="control" placeholder="0812-0000-0000" />
                  </div>
                  <div className="field">
                    <label htmlFor="ecNotes">{isEn ? "Important notes" : "Catatan penting"}</label>
                    <input id="ecNotes" type="text" value={emergencyNotes} onChange={(e) => setEmergencyNotes(e.target.value)} className="control" />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">
                  {isEn ? "Save emergency info" : "Simpan info darurat"}
                </button>
              </form>
            </div>

            <div className="panel">
              <h2 className="title-md">{isEn ? "Quick health card" : "Kartu ringkasan kesehatan"}</h2>
              <div className="grid-2">
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Blood type & Contact" : "Golongan Darah & Kontak"}</div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {bloodType || "-"} • {emergencyContactName || "-"} ({emergencyContactPhone || "-"})
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Recorded allergies" : "Alergi tercatat"}</div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryAllergies.length
                      ? summaryAllergies.map((a) => a.allergen_name).join(", ")
                      : isEn
                      ? "None recorded"
                      : "Belum tercatat"}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Recorded medications" : "Obat tercatat"}</div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryMeds.length
                      ? summaryMeds.map((m) => m.medication_name).join(", ")
                      : isEn
                      ? "None recorded"
                      : "Belum tercatat"}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">{isEn ? "Recorded conditions" : "Kondisi tercatat"}</div>
                  <div style={{ fontWeight: 600, marginTop: "4px" }}>
                    {summaryConditions.length
                      ? summaryConditions.map((c) => c.condition_name).join(", ")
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
        onConfirm={handleVerifyPasswordAndDeleteAccount}
        onCancel={() => {
          setDeleteAccountPasswordOpen(false);
          setDeleteAccountError("");
        }}
      />
    </div>
  );
}