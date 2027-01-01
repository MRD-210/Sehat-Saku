import { supabase } from "../lib/supabase";

export const PROFILE_AVATAR_BUCKET = "profile-avatars";
const LEGACY_MIGRATION_KEY = "legacy_local_storage_migrated_v1";

const PROFILE_COLUMNS = [
  "id",
  "full_name",
  "nickname",
  "email",
  "date_of_birth",
  "phone",
  "blood_type",
  "emergency_contact_name",
  "emergency_contact_phone",
  "emergency_notes",
  "theme",
  "language",
  "avatar_path",
  "medication_preferences",
].join(",");

function isEnglishLang() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("ss-lang") === "en";
}

function pickMsg(idMsg, enMsg, isEn = isEnglishLang()) {
  return isEn ? enMsg : idMsg;
}

function readJson(key, fallback = {}) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function isNonEmpty(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

function getImageExtension(mimeType) {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

export function formatEmergencyBirthSummary(dateOfBirth, isEn = false) {
  if (!dateOfBirth) {
    return {
      formatted: "-",
      ageText: isEn ? "Not set" : "Belum diisi",
    };
  }

  const normalized = String(dateOfBirth).slice(0, 10);
  const parsed = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { formatted: String(dateOfBirth), ageText: "-" };
  }

  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }

  const formatted = parsed.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const safeAge = Math.max(0, age);
  const ageText = isEn ? `${safeAge} yrs` : `${safeAge} thn`;

  return { formatted, ageText };
}

async function uploadLegacyAvatar(userId, dataUrl) {
  if (!supabase || !dataUrl?.startsWith("data:image/")) {
    return { path: null, error: null };
  }

  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(blob.type) || blob.size > 5 * 1024 * 1024) {
      return {
        path: null,
        error: new Error(
          pickMsg(
            "Foto profil lama tidak memenuhi format atau ukuran yang didukung.",
            "Legacy profile photo does not meet the supported format or size."
          )
        ),
      };
    }

    const path = `${userId}/avatar-${Date.now()}.${getImageExtension(blob.type)}`;

    const { error } = await supabase.storage
      .from(PROFILE_AVATAR_BUCKET)
      .upload(path, blob, {
        contentType: blob.type,
        upsert: false,
      });

    return { path: error ? null : path, error };
  } catch (error) {
    return { path: null, error };
  }
}

export async function loadAndMigrateUserProfile(userId, authUser) {
  if (!supabase || !userId) {
    return {
      profile: null,
      avatarUrl: "",
      error: new Error(
        pickMsg("Sesi pengguna tidak tersedia.", "User session is unavailable.")
      ),
    };
  }

  const { data: existing, error: readError } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (readError) {
    return { profile: null, avatarUrl: "", error: readError };
  }

  const profile = existing || {};

  const preferences =
    profile.medication_preferences &&
    typeof profile.medication_preferences === "object"
      ? profile.medication_preferences
      : {};

  const migrationComplete = Boolean(preferences[LEGACY_MIGRATION_KEY]);
  const avatarMigrationPending = Boolean(preferences.avatar_migration_pending);

  let avatarPath = profile.avatar_path || null;
  let avatarUrl = "";

  if (!migrationComplete || avatarMigrationPending) {
    const legacyNickname = (localStorage.getItem(`ss-nickname-${userId}`) || "").trim();
    const legacyPhone = (localStorage.getItem(`ss-phone-${userId}`) || "").trim();
    const legacyBirthDate = (
      localStorage.getItem(`ss-dob-${userId}`) ||
      localStorage.getItem(`ss-birth-date-${userId}`) ||
      ""
    ).trim();
    const legacyAvatar = localStorage.getItem(`ss-avatar-${userId}`) || "";
    const legacyTheme = localStorage.getItem("ss-theme");
    const legacyLanguage = localStorage.getItem("ss-lang");
    const legacyBloodType = localStorage.getItem(`ss-blood-${userId}`);
    const legacyEmergencyName = localStorage.getItem(`ss-ec-name-${userId}`);
    const legacyEmergencyPhone = localStorage.getItem(`ss-ec-phone-${userId}`);
    const legacyEmergencyNotes = localStorage.getItem(`ss-ec-notes-${userId}`);

    const storedReminders =
      preferences.reminders && typeof preferences.reminders === "object"
        ? preferences.reminders
        : {};
    const storedTaken =
      preferences.taken && typeof preferences.taken === "object"
        ? preferences.taken
        : {};

    const scopedReminders = readJson(`ss-med-reminders-${userId}`, null);
    const scopedTaken = readJson(`ss-med-taken-${userId}`, null);

    let legacyMedicationIds = new Set();

    if (!scopedReminders || !scopedTaken) {
      const { data: ownMedications, error: medicationsError } = await supabase
        .from("medications")
        .select("id")
        .eq("user_id", userId);

      if (!medicationsError) {
        legacyMedicationIds = new Set((ownMedications || []).map((item) => item.id));
      }
    }

    const filterToOwnMedications = (value) =>
      Object.fromEntries(
        Object.entries(value && typeof value === "object" ? value : {}).filter(([id]) =>
          legacyMedicationIds.has(id)
        )
      );

    const reminders =
      Object.keys(storedReminders).length > 0
        ? storedReminders
        : scopedReminders && typeof scopedReminders === "object"
        ? scopedReminders
        : filterToOwnMedications(readJson("ss-med-reminders", {}));

    const taken =
      Object.keys(storedTaken).length > 0
        ? storedTaken
        : scopedTaken && typeof scopedTaken === "object"
        ? scopedTaken
        : filterToOwnMedications(readJson("ss-med-taken", {}));

    let avatarUploadPending = false;

    if (!avatarPath && legacyAvatar.startsWith("data:image/")) {
      const uploaded = await uploadLegacyAvatar(userId, legacyAvatar);
      if (uploaded.path) {
        avatarPath = uploaded.path;
      } else {
        avatarUploadPending = true;
      }
    }

    const nextPreferences = {
      ...preferences,
      reminders,
      taken,
      avatar_migration_pending: avatarUploadPending,
      [LEGACY_MIGRATION_KEY]: true,
    };

    const nextProfile = {
      id: userId,
      full_name: isNonEmpty(profile.full_name)
        ? profile.full_name
        : authUser?.user_metadata?.full_name || authUser?.email || "",
      nickname: isNonEmpty(profile.nickname) ? profile.nickname : legacyNickname,
      email: isNonEmpty(profile.email) ? profile.email : authUser?.email || null,
      date_of_birth: isNonEmpty(profile.date_of_birth)
        ? profile.date_of_birth
        : legacyBirthDate || null,
      phone: isNonEmpty(profile.phone) ? profile.phone : legacyPhone || null,
      blood_type: isNonEmpty(profile.blood_type)
        ? profile.blood_type
        : legacyBloodType || null,
      emergency_contact_name: isNonEmpty(profile.emergency_contact_name)
        ? profile.emergency_contact_name
        : legacyEmergencyName || null,
      emergency_contact_phone: isNonEmpty(profile.emergency_contact_phone)
        ? profile.emergency_contact_phone
        : legacyEmergencyPhone || null,
      emergency_notes: isNonEmpty(profile.emergency_notes)
        ? profile.emergency_notes
        : legacyEmergencyNotes || null,
      theme: ["light", "dark", "system"].includes(legacyTheme)
        ? legacyTheme
        : profile.theme || "light",
      language: ["id", "en"].includes(legacyLanguage)
        ? legacyLanguage
        : profile.language || "id",
      avatar_path: avatarPath,
      medication_preferences: nextPreferences,
      updated_at: new Date().toISOString(),
    };

    const { error: saveError } = await supabase
      .from("profiles")
      .upsert(nextProfile, { onConflict: "id" });

    if (saveError) {
      return {
        profile: existing || null,
        avatarUrl: legacyAvatar || "",
        error: saveError,
      };
    }

    localStorage.setItem(`ss-med-reminders-${userId}`, JSON.stringify(reminders));
    localStorage.setItem(`ss-med-taken-${userId}`, JSON.stringify(taken));

    if (avatarPath) {
      localStorage.removeItem(`ss-avatar-${userId}`);
    }
  }

  const { data: refreshed, error: refreshError } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (refreshError) {
    return { profile: null, avatarUrl: "", error: refreshError };
  }

  const finalProfile = refreshed || profile;

  if (finalProfile.avatar_path) {
    const { data: signed, error: signedError } = await supabase.storage
      .from(PROFILE_AVATAR_BUCKET)
      .createSignedUrl(finalProfile.avatar_path, 60 * 60);

    if (!signedError) {
      avatarUrl = signed?.signedUrl || "";
    }
  }

  if (!avatarUrl) {
    avatarUrl = localStorage.getItem(`ss-avatar-${userId}`) || "";
  }

  return { profile: finalProfile, avatarUrl, error: null };
}

export async function saveProfileFields(userId, fields) {
  if (!supabase || !userId) {
    return {
      error: new Error(
        pickMsg("Sesi pengguna tidak tersedia.", "User session is unavailable.")
      ),
    };
  }

  const { email: _ignoredEmail, ...safeFields } = fields || {};

  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        ...safeFields,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

  return { error };
}

export async function uploadProfileAvatar(userId, file) {
  if (!supabase || !userId || !file) {
    return {
      path: null,
      signedUrl: "",
      error: new Error(
        pickMsg("Data foto profil tidak lengkap.", "Profile photo data is incomplete.")
      ),
    };
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    return {
      path: null,
      signedUrl: "",
      error: new Error(
        pickMsg(
          "Format foto harus JPG, PNG, atau WebP.",
          "Photo format must be JPG, PNG, or WebP."
        )
      ),
    };
  }

  if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
    return {
      path: null,
      signedUrl: "",
      error: new Error(
        pickMsg("Ukuran foto maksimal 5 MB.", "Maximum photo size is 5 MB.")
      ),
    };
  }

  const extension = getImageExtension(file.type);
  const path = `${userId}/avatar-${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(PROFILE_AVATAR_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { path: null, signedUrl: "", error: uploadError };
  }

  const { error: profileError } = await saveProfileFields(userId, {
    avatar_path: path,
  });

  if (profileError) {
    await supabase.storage.from(PROFILE_AVATAR_BUCKET).remove([path]);
    return { path: null, signedUrl: "", error: profileError };
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(PROFILE_AVATAR_BUCKET)
    .createSignedUrl(path, 60 * 60);

  return {
    path,
    signedUrl: signed?.signedUrl || "",
    error: signedError,
  };
}

export async function removeProfileAvatar(userId, oldPath) {
  if (!supabase || !userId) {
    return {
      error: new Error(
        pickMsg("Sesi pengguna tidak tersedia.", "User session is unavailable.")
      ),
    };
  }

  const { error: profileError } = await saveProfileFields(userId, {
    avatar_path: null,
  });

  if (profileError) return { error: profileError };

  if (oldPath) {
    const { error: storageError } = await supabase.storage
      .from(PROFILE_AVATAR_BUCKET)
      .remove([oldPath]);

    if (storageError) return { error: storageError };
  }

  return { error: null };
}

export async function saveMedicationPreferences(userId, preferences) {
  if (!supabase || !userId) {
    return {
      error: new Error(
        pickMsg("Sesi pengguna tidak tersedia.", "User session is unavailable.")
      ),
    };
  }

  const { data: current, error: readError } = await supabase
    .from("profiles")
    .select("medication_preferences")
    .eq("id", userId)
    .maybeSingle();

  if (readError) return { error: readError };

  const currentPreferences =
    current?.medication_preferences &&
    typeof current.medication_preferences === "object"
      ? current.medication_preferences
      : {};

  const { error } = await saveProfileFields(userId, {
    medication_preferences: {
      ...currentPreferences,
      ...preferences,
      [LEGACY_MIGRATION_KEY]: true,
    },
  });

  return { error };
}