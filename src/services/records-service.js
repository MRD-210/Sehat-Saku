import { supabase, isSupabaseConfigured } from "../lib/supabase";

const ALLOWED_TABLES = {
  medications: {
    table: "medications",
    columns: "id, medication_name, dosage, frequency, start_date, end_date, status, notes, created_at",
    orderBy: "created_at",
  },
  allergies: {
    table: "allergies",
    columns: "id, allergen_name, reaction, severity, notes, created_at",
    orderBy: "created_at",
  },
  conditions: {
    table: "conditions",
    columns: "id, condition_name, diagnosed_date, status, notes, created_at",
    orderBy: "created_at",
  },
};

export async function listRecordsByType(type, userId) {
  const cfg = ALLOWED_TABLES[type];
  if (!cfg || !isSupabaseConfigured || !supabase || !userId) {
    return { data: [], error: new Error("Jenis catatan atau konfigurasi tidak valid.") };
  }

  return supabase
    .from(cfg.table)
    .select(cfg.columns)
    .eq("user_id", userId)
    .order(cfg.orderBy, { ascending: false });
}

export async function createRecordByType(type, userId, payload) {
  const cfg = ALLOWED_TABLES[type];
  if (!cfg || !isSupabaseConfigured || !supabase || !userId) {
    return { error: new Error("Jenis catatan atau konfigurasi tidak valid.") };
  }

  return supabase
    .from(cfg.table)
    .insert({
      user_id: userId,
      ...payload,
    })
    .select(cfg.columns)
    .single();
}

export async function deleteRecordByType(type, userId, id) {
  const cfg = ALLOWED_TABLES[type];
  if (!cfg || !isSupabaseConfigured || !supabase || !userId || !id) {
    return { error: new Error("Data penghapusan tidak lengkap.") };
  }

  return supabase
    .from(cfg.table)
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
}