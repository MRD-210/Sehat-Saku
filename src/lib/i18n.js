// Memilih pesan sesuai bahasa yang dipilih pengguna (default: Indonesia).
export function pickMsg(idMsg, enMsg) {
  if (typeof window !== "undefined" && localStorage.getItem("ss-lang") === "en") {
    return enMsg;
  }
  return idMsg;
}
