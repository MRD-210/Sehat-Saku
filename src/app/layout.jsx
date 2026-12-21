import "./globals.css";
import Topbar from "../components/Topbar";

export const metadata = {
  title: "Sehat Saku — Riwayat Kesehatan Pribadi",
  description:
    "Ruang terstruktur untuk mencatat kunjungan, kondisi, obat, alergi, dan dokumen kesehatan pribadi.",
  icons: {
    icon: "/Sehat Saku.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <div className="app-shell">
          <Topbar />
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