"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function Topbar() {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [lang, setLang] = useState("id");

  useEffect(() => {
    const savedLang = localStorage.getItem("ss-lang") || "id";
    setLang(savedLang);
  }, [pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data?.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user || null);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  function toggleLang() {
    const next = lang === "id" ? "en" : "id";
    setLang(next);
    localStorage.setItem("ss-lang", next);
    window.dispatchEvent(new CustomEvent("ss-lang-change", { detail: next }));
  }

  const isEn = lang === "en";
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <img src="/Sehat Saku.svg" alt="Logo Sehat Saku" className="brand-logo" />
          <span>Sehat Saku</span>
        </Link>

        <nav className="nav-row" aria-label="Navigasi utama">
          <button
            type="button"
            onClick={toggleLang}
            className="lang-switch-btn"
            aria-label={isEn ? "Switch language to Indonesian" : "Ganti bahasa ke Inggris"}
          >
            {isEn ? "ID / EN (EN)" : "ID / EN (ID)"}
          </button>

          {user ? (
            !isDashboard && (
              <Link href="/dashboard" className="btn btn-primary" style={{ padding: "8px 14px" }}>
                {isEn ? "Dashboard" : "Dashboard"}
              </Link>
            )
          ) : (
            <>
              <Link href="/login" className="btn btn-outline-stroke" style={{ padding: "8px 14px" }}>
                {isEn ? "Sign In" : "Masuk"}
              </Link>
              <Link href="/register" className="btn btn-primary" style={{ padding: "8px 14px" }}>
                {isEn ? "Sign Up" : "Daftar"}
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}