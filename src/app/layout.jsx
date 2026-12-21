import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Sehat Saku — Riwayat Kesehatan Pribadi",
  description:
    "Ruang terstruktur untuk mencatat kunjungan, kondisi, obat, alergi, dan dokumen kesehatan pribadi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <div className="app-shell">
          <header className="topbar">
            <div className="topbar-inner">
              <Link href="/" className="brand">
                <img src="/Sehat Saku.svg" alt="Logo Sehat Saku" className="brand-logo" />
                <span>Sehat Saku</span>
              </Link>
              <nav className="nav-row" aria-label="Navigasi utama">
                <Link href="/dashboard" className="nav-link">
                  Beranda
                </Link>
                <Link href="/dashboard/documents" className="nav-link">
                  Dokumen Medis
                </Link>
                <Link href="/dashboard/records" className="nav-link">
                  Obat & Alergi
                </Link>
                <Link href="/login" className="nav-link">
                  Masuk
                </Link>
                <Link href="/register" className="btn btn-primary">
                  Buat Akun
                </Link>
              </nav>
            </div>
          </header>

          <main className="main-area">{children}</main>

          <footer className="footer">
            <div className="footer-inner">
              <span>Sehat Saku — Catatan pribadi yang Anda kelola sendiri.</span>
              <span>Bukan layanan medis atau alat diagnosis.</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}