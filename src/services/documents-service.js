import { supabase } from "../lib/supabase";

export const BUCKET_NAME = "medical-documents";

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

function pickMsg(idMsg, enMsg) {
  if (typeof window !== "undefined" && localStorage.getItem("ss-lang") === "en") {
    return enMsg;
  }
  return idMsg;
}

function sanitizeFilename(name) {
  return String(name || "document")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120);
}

export function validateDocumentFile(file) {
  if (!file) {
    return pickMsg("Pilih berkas terlebih dahulu.", "Please select a file first.");
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return pickMsg(
      "Format berkas harus PDF, JPG/JPEG, atau PNG.",
      "File format must be PDF, JPG/JPEG, or PNG."
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return pickMsg("Ukuran berkas maksimal 10 MB.", "Maximum file size is 10 MB.");
  }

  return null;
}

export async function listDocuments(userId) {
  if (!supabase || !userId) {
    return {
      data: [],
      error: new Error(pickMsg("Sesi tidak valid.", "Invalid session.")),
    };
  }

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return { data: data || [], error };
}

export async function uploadPrivateDocument({
  userId,
  title,
  file,
  visitId = null,
}) {
  if (!supabase || !userId) {
    return {
      data: null,
      error: new Error(pickMsg("Pengguna belum masuk.", "User is not signed in.")),
    };
  }

  const cleanTitle = String(title || "").trim();

  if (!cleanTitle) {
    return {
      data: null,
      error: new Error(
        pickMsg("Judul dokumen wajib diisi.", "Document title is required.")
      ),
    };
  }

  const validationError = validateDocumentFile(file);
  if (validationError) {
    return { data: null, error: new Error(validationError) };
  }

  const safeName = sanitizeFilename(file.name);
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${userId}/${uniquePrefix}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { data: null, error: uploadError };
  }

  const { data: inserted, error: dbError } = await supabase
    .from("documents")
    .insert({
      user_id: userId,
      visit_id: visitId || null,
      title: cleanTitle,
      original_filename: file.name,
      storage_path: storagePath,
      mime_type: file.type,
      file_size_bytes: file.size,
    })
    .select("*")
    .single();

  if (dbError) {
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
    return { data: null, error: dbError };
  }

  return { data: inserted, error: null };
}

export async function createDocumentSignedUrl(
  storagePath,
  expiresInSeconds = 60
) {
  if (!supabase || !storagePath) {
    return {
      signedUrl: null,
      error: new Error(pickMsg("Path dokumen tidak valid.", "Invalid document path.")),
    };
  }

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(storagePath, expiresInSeconds);

  return { signedUrl: data?.signedUrl || null, error };
}

export async function deletePrivateDocument({
  userId,
  docId,
  storagePath,
}) {
  if (!supabase || !userId || !docId || !storagePath) {
    return {
      error: new Error(
        pickMsg("Data dokumen tidak lengkap.", "Document data is incomplete.")
      ),
    };
  }

  const { error: storageError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([storagePath]);

  if (storageError) {
    return { error: storageError };
  }

  const { error: dbError } = await supabase
    .from("documents")
    .delete()
    .eq("id", docId)
    .eq("user_id", userId);

  return { error: dbError };
}