import Link from "next/link";

export default function HomePage() {
  return (
    <section className="panel" style={{ padding: "40px 28px" }}>
      <span className="eyebrow">Catatan Kesehatan Pribadi</span>
      <h1 className="title-xl" style={{ maxWidth: "20ch" }}>
        Riwayat kesehatan, tertata dalam satu tempat.
      </h1>
      <p className="muted" style={{ maxWidth: "56ch", fontSize: "16px", marginBottom: "24px" }}>
        Simpan catatan kunjungan, kondisi yang Anda catat, riwayat obat, alergi, dan berkas
        pendukung dalam akun privat yang hanya dapat diakses oleh Anda.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginBottom: "32px" }}>
        <Link href="/register" className="btn btn-primary">
          Buat Akun
        </Link>
        <Link href="/login" className="btn btn-secondary">
          Masuk
        </Link>
      </div>

      <div className="grid-2">
        <div className="stat-card">
          <div className="title-md">Riwayat kunjungan</div>
          <p className="muted">
            Catat tanggal, fasilitas, jenis pemeriksaan, alasan, dan ringkasan menurut catatan Anda.
          </p>
        </div>
        <div className="stat-card">
          <div className="title-md">Dokumen medis privat</div>
          <p className="muted">
            Simpan hasil pemeriksaan, surat rujukan, atau berkas pendukung dalam penyimpanan privat.
          </p>
        </div>
        <div className="stat-card">
          <div className="title-md">Obat & alergi</div>
          <p className="muted">
            Kelola daftar obat yang pernah atau sedang digunakan serta alergi yang Anda catat.
          </p>
        </div>
        <div className="stat-card">
          <div className="title-md">Akses terbatas pemilik</div>
          <p className="muted">
            Dilindungi autentikasi dan aturan akses baris data sehingga data privat tidak dibuka publik.
          </p>
        </div>
      </div>
    </section>
  );
}