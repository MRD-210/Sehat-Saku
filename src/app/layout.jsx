"use client";

import "./globals.css";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Topbar from "../components/Topbar";

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <html lang="id">
      <head>
        <title>Sehat Saku — Riwayat Kesehatan Pribadi</title>
        <meta
          name="description"
          content="Ruang terstruktur untuk mencatat kunjungan, kondisi, obat, alergi, dan dokumen kesehatan pribadi."
        />
        <link rel="icon" href="/Sehat Saku.svg" />
      </head>
      <body>
        <div className="app-shell">
          <Topbar />
          <main className={isDashboard ? "main-area main-area-dashboard" : "main-area"}>
            {children}
          </main>
          {!isDashboard && (
            <footer className="footer">
              <div className="footer-grid">
                <div className="footer-brand-col">
                  <div className="footer-brand-title">Sehat Saku</div>
                  <p className="footer-copy">
                    Catatan kesehatan pribadi yang Anda kelola sendiri. Bukan layanan medis atau
                    alat diagnosis.
                  </p>
                </div>

                <div className="footer-col">
                  <span className="footer-col-title">Akun</span>
                  <Link href="/login" className="footer-link">Masuk</Link>
                  <Link href="/register" className="footer-link">Buat Akun</Link>
                </div>

                <div className="footer-col">
                  <span className="footer-col-title">Ruang Kerja</span>
                  <Link href="/dashboard" className="footer-link">Ringkasan</Link>
                  <Link href="/dashboard/documents" className="footer-link">Dokumen Medis</Link>
                  <Link href="/dashboard/records" className="footer-link">Obat & Alergi</Link>
                </div>
              </div>

              <div className="footer-base">
                <span>© {new Date().getFullYear()} Sehat Saku</span>
                <span>Akses terikat autentikasi & RLS</span>
              </div>
            </footer>
          )}
        </div>
      </body>
    </html>
  );
}