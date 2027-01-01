import { supabase } from "../lib/supabase";

const TABLE_MAP = {
  medications: "medications",
  allergies: "allergies",
  conditions: "conditions",
};

const ORDER_MAP = {
  medications: { column: "created_at", ascending: false },
  allergies: { column: "created_at", ascending: false },
  conditions: { column: "created_at", ascending: false },
};

function pickMsg(idMsg, enMsg) {
  if (typeof window !== "undefined" && localStorage.getItem("ss-lang") === "en") {
    return enMsg;
  }
  return idMsg;
}

export async function listRecordsByType(type, userId) {
  const table = TABLE_MAP[type];
  if (!table || !supabase || !userId) {
    return {
      data: [],
      error: new Error(pickMsg("Jenis catatan tidak valid.", "Invalid record type.")),
    };
  }

  const order = ORDER_MAP[type];
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("user_id", userId)
    .order(order.column, { ascending: order.ascending });

  return { data: data || [], error };
}

export async function createRecordByType(type, userId, payload) {
  const table = TABLE_MAP[type];
  if (!table || !supabase || !userId) {
    return {
      data: null,
      error: new Error(pickMsg("Jenis catatan tidak valid.", "Invalid record type.")),
    };
  }

  const { data, error } = await supabase
    .from(table)
    .insert({
      ...payload,
      user_id: userId,
    })
    .select("*")
    .single();

  return { data, error };
}

export async function deleteRecordByType(type, userId, id) {
  const table = TABLE_MAP[type];
  if (!table || !supabase || !userId || !id) {
    return {
      error: new Error(
        pickMsg("Parameter penghapusan tidak lengkap.", "Deletion parameters are incomplete.")
      ),
    };
  }

  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  return { error };
}