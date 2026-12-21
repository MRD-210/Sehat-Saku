"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Topbar() {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href={isDashboard ? "/dashboard" : "/"} className="brand">
          <img src="/Sehat Saku.svg" alt="Logo Sehat Saku" className="brand-logo" />
          <span>Sehat Saku</span>
        </Link>

        {!isDashboard && (
          <nav className="nav-row" aria-label="Navigasi utama">
            <Link href="/login" className="nav-link">
              Masuk
            </Link>
            <Link href="/register" className="btn btn-primary">
              Buat Akun
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}