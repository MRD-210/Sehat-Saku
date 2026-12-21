import { supabase, isSupabaseConfigured } from "../lib/supabase";

const BUCKET_NAME = "medical-documents";
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["application/pdf", "image/jpeg", "image/png"];

function sanitizeFilename(name) {
  return String(name || "document")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 100);
}

export function validateDocumentFile(file) {
  if (!file) {
    return "Pilih berkas terlebih dahulu.";
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return "Format berkas tidak didukung. Gunakan PDF, JPG/JPEG, atau PNG.";
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return "Ukuran berkas harus lebih dari 0 dan maksimal 10 MB.";
  }
  return null;
}

export async function listDocuments(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { data: [], error: new Error("Supabase belum dikonfigurasi.") };
  }

  return supabase
    .from("documents")
    .select("id, visit_id, title, original_filename, storage_path, mime_type, file_size_bytes, uploaded_at")
    .eq("user_id", userId)
    .order("uploaded_at", { ascending: false });
}

export async function uploadPrivateDocument({ userId, title, file, visitId = null }) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { error: new Error("Sesi atau konfigurasi Supabase tidak valid.") };
  }

  const validationError = validateDocumentFile(file);
  if (validationError) {
    return { error: new Error(validationError) };
  }

  const docId = crypto.randomUUID();
  const safeName = sanitizeFilename(file.name);
  const storagePath = `${userId}/${docId}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { error: new Error("Gagal mengunggah berkas ke penyimpanan privat.") };
  }

  const { data, error: insertError } = await supabase
    .from("documents")
    .insert({
      id: docId,
      user_id: userId,
      visit_id: visitId || null,
      title: title.trim() || safeName,
      original_filename: file.name,
      storage_path: storagePath,
      mime_type: file.type,
      file_size_bytes: file.size,
    })
    .select("id, visit_id, title, original_filename, storage_path, mime_type, file_size_bytes, uploaded_at")
    .single();

  if (insertError) {
    await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
    return { error: new Error("Metadata dokumen gagal disimpan.") };
  }

  return { data, error: null };
}

export async function createDocumentSignedUrl(storagePath, expiresInSeconds = 60) {
  if (!isSupabaseConfigured || !supabase || !storagePath) {
    return { signedUrl: null, error: new Error("Path dokumen tidak valid.") };
  }

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return { signedUrl: null, error: new Error("Tautan akses sementara gagal dibuat.") };
  }

  return { signedUrl: data.signedUrl, error: null };
}

export async function deletePrivateDocument({ userId, docId, storagePath }) {
  if (!isSupabaseConfigured || !supabase || !userId || !docId) {
    return { error: new Error("Data dokumen tidak lengkap.") };
  }

  if (storagePath) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([storagePath]);

    if (storageError) {
      return { error: new Error("Gagal menghapus berkas dari penyimpanan.") };
    }
  }

  const { error: dbError } = await supabase
    .from("documents")
    .delete()
    .eq("id", docId)
    .eq("user_id", userId);

  if (dbError) {
    return { error: new Error("Gagal menghapus metadata dokumen.") };
  }

  return { error: null };
}