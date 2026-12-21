import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <section className="panel">
        <span className="eyebrow">Catatan kesehatan pribadi</span>
        <h1 className="title-xl">Riwayat kesehatan, tertata dalam satu tempat.</h1>
        <p className="muted" style={{ maxWidth: "620px", marginBottom: "22px" }}>
          Sehat Saku membantu Anda menyimpan riwayat kunjungan, dokumen medis, riwayat obat,
          dan alergi dalam satu akun. Semua catatan ditulis sendiri oleh Anda dan bisa dibuka
          kembali kapan saja.
        </p>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link href="/register" className="btn btn-primary">
            Buat Akun
          </Link>
          <Link href="/login" className="btn btn-secondary">
            Masuk
          </Link>
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <h2 className="title-md">Riwayat kunjungan</h2>
          <p className="muted">
            Catat tanggal, fasilitas, dan alasan kunjungan agar mudah ditemukan kembali.
          </p>
        </div>
        <div className="panel">
          <h2 className="title-md">Dokumen medis privat</h2>
          <p className="muted">
            Simpan hasil lab, surat rujukan, dan berkas lain yang hanya dapat dibuka oleh Anda.
          </p>
        </div>
        <div className="panel">
          <h2 className="title-md">Obat dan alergi</h2>
          <p className="muted">
            Daftar obat yang pernah dikonsumsi dan alergi yang pernah Anda catat, lengkap dengan
            keterangan sendiri.
          </p>
        </div>
        <div className="panel">
          <h2 className="title-md">Akses pribadi</h2>
          <p className="muted">
            Data kesehatan Anda hanya dapat diakses setelah Anda masuk ke akun sendiri.
          </p>
        </div>
      </section>
    </div>
  );
}