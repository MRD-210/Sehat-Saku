"use client";

import "./globals.css";
import { usePathname } from "next/navigation";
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
              <div className="footer-inner">
                <span>Sehat Saku — Catatan pribadi yang Anda kelola sendiri.</span>
                <span>Bukan layanan medis atau alat diagnosis.</span>
              </div>
            </footer>
          )}
        </div>
      </body>
    </html>
  );
}