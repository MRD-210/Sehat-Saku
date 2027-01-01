import { supabase } from "../lib/supabase";
import { loadAndMigrateUserProfile } from "./profile-service";

function pickMsg(idMsg, enMsg) {
  if (typeof window !== "undefined" && localStorage.getItem("ss-lang") === "en") {
    return enMsg;
  }
  return idMsg;
}

export async function requestOneClickEmailChange(newEmail) {
  if (!supabase) {
    return {
      error: new Error(
        pickMsg("Supabase belum terkonfigurasi.", "Supabase is not configured.")
      ),
    };
  }

  const normalizedEmail = String(newEmail || "").trim().toLowerCase();
  if (!normalizedEmail) {
    return {
      error: new Error(
        pickMsg("Email baru wajib diisi.", "New email is required.")
      ),
    };
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";

  const { data, error } = await supabase.auth.updateUser(
    { email: normalizedEmail },
    origin ? { emailRedirectTo: `${origin}/login` } : undefined
  );

  return { data, error };
}

export async function refreshAuthenticatedUserAndProfile() {
  if (!supabase) {
    return { user: null, profile: null, avatarUrl: "", error: null };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user || null;

  if (userError || !user) {
    return {
      user: null,
      profile: null,
      avatarUrl: "",
      error: userError || null,
    };
  }

  const synced = await loadAndMigrateUserProfile(user.id, user);

  return {
    user,
    profile: synced.profile,
    avatarUrl: synced.avatarUrl,
    error: synced.error,
  };
}