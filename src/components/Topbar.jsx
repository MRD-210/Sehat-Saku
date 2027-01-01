"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

export default function Topbar() {
  const pathname = usePathname();
  const menuRef = useRef(null);

  const [user, setUser] = useState(null);
  const [lang, setLang] = useState("id");
  const [theme, setTheme] = useState("light");
  const [a11yOpen, setA11yOpen] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem("ss-lang") || "id";
    const savedTheme = localStorage.getItem("ss-theme") || "light";
    setLang(savedLang);
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
    setA11yOpen(false);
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

  useEffect(() => {
    if (!a11yOpen) return;

    function onKeyDown(e) {
      if (e.key === "Escape") setA11yOpen(false);
    }
    function onPointerDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setA11yOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [a11yOpen]);

  function applyTheme(nextTheme) {
    setTheme(nextTheme);
    localStorage.setItem("ss-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    window.dispatchEvent(new CustomEvent("ss-theme-change", { detail: nextTheme }));
  }

  function applyLang(nextLang) {
    setLang(nextLang);
    localStorage.setItem("ss-lang", nextLang);
    window.dispatchEvent(new CustomEvent("ss-lang-change", { detail: nextLang }));
  }

  const isEn = lang === "en";
  const isDashboard = pathname?.startsWith("/dashboard");

  return (
    <header className="topbar">
      <div className={isDashboard ? "topbar-inner topbar-inner-dashboard" : "topbar-inner"}>
        <Link href="/" className="brand">
          <img src="/Sehat Saku.svg" alt="Logo Sehat Saku" className="brand-logo" />
          <span>Sehat Saku</span>
        </Link>

        {!isDashboard && (
          <nav className="nav-row" aria-label={isEn ? "Main navigation" : "Navigasi utama"}>
            <div className="a11y-anchor" ref={menuRef}>
              <button
                type="button"
                onClick={() => setA11yOpen((prev) => !prev)}
                aria-expanded={a11yOpen}
                aria-haspopup="menu"
                className="a11y-trigger-btn"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="5" r="1.5" />
                  <path d="M5 9h14" />
                  <path d="M12 9v12" />
                  <path d="m8.5 21 3.5-6 3.5 6" />
                </svg>
                <span>{isEn ? "Accessibility" : "Aksesibilitas"}</span>
                <span aria-hidden="true" className="a11y-caret">
                  ▾
                </span>
              </button>

              {a11yOpen && (
                <div
                  role="menu"
                  aria-label={isEn ? "Accessibility options" : "Opsi aksesibilitas"}
                  className="a11y-popover"
                >
                  <div className="a11y-popover-head">
                    <span>{isEn ? "Accessibility" : "Aksesibilitas"}</span>
                    <span className="a11y-status-pill">
                      {theme === "dark" ? (isEn ? "Dark" : "Gelap") : isEn ? "Light" : "Terang"} ·{" "}
                      {lang.toUpperCase()}
                    </span>
                  </div>

                  <div className="a11y-group">
                    <div className="a11y-group-label">{isEn ? "Theme" : "Tema"}</div>
                    <div className="a11y-segment" role="group" aria-label="Theme">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={theme === "light"}
                        onClick={() => applyTheme("light")}
                        className={theme === "light" ? "a11y-opt a11y-opt-active" : "a11y-opt"}
                      >
                        {isEn ? "Light" : "Terang"}
                      </button>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={theme === "dark"}
                        onClick={() => applyTheme("dark")}
                        className={theme === "dark" ? "a11y-opt a11y-opt-active" : "a11y-opt"}
                      >
                        {isEn ? "Dark" : "Gelap"}
                      </button>
                    </div>
                  </div>

                  <div className="a11y-divider" />

                  <div className="a11y-group">
                    <div className="a11y-group-label">{isEn ? "Language" : "Bahasa"}</div>
                    <div className="a11y-segment" role="group" aria-label="Language">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={lang === "id"}
                        onClick={() => applyLang("id")}
                        className={lang === "id" ? "a11y-opt a11y-opt-active" : "a11y-opt"}
                      >
                        Indonesia
                      </button>
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={lang === "en"}
                        onClick={() => applyLang("en")}
                        className={lang === "en" ? "a11y-opt a11y-opt-active" : "a11y-opt"}
                      >
                        English
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <Link href="/dashboard" className="btn btn-primary" style={{ padding: "8px 14px" }}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn btn-outline-stroke" style={{ padding: "8px 14px" }}>
                  {isEn ? "Sign In" : "Masuk"}
                </Link>
                <Link href="/register" className="btn btn-primary lp-cta-primary" style={{ padding: "8px 14px" }}>
                  {isEn ? "Sign Up" : "Daftar"}
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}