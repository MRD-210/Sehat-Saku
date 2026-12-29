"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../components/RevealOnScroll";

function SituationIcon({ kind }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (kind === "clinic") {
    return (
      <svg {...common}>
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M12 9v4" />
        <path d="M10 11h4" />
      </svg>
    );
  }
  if (kind === "pill") {
    return (
      <svg {...common}>
        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
        <path d="m8.5 8.5 7 7" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </svg>
  );
}

const COPY = {
  id: {
    eyebrow: "Personal Health Record · Privat",
    title: "Saat dokter bertanya soal obat lama dan alergi, catatannya sudah ada di saku.",
    lead: "Sehat Saku menyatukan kronologi kunjungan, berkas hasil lab, daftar obat, dan alergi dalam satu akun yang Anda kelola sendiri—tanpa feed sosial dan tanpa klaim diagnosis medis.",
    ctaPrimary: "Buat Akun",
    ctaSecondary: "Masuk",
    facts: [
      { k: "4 modul inti", v: "Kunjungan, dokumen, obat, alergi" },
      { k: "Isolasi data", v: "RLS per user_id di PostgreSQL" },
      { k: "Format berkas", v: "PDF, JPG, PNG (maks. 10 MB)" },
    ],
    specimenTitle: "PRATINJAU INTERAKTIF",
    specimenBadge: "Milik pemilik akun",
    specimenTabs: [
      {
        id: "visit",
        label: "Kunjungan",
        meta: "12 Okt 2026 · Klinik Pratama Sehat",
        heading: "Kontrol tekanan darah & evaluasi obat",
        note: "Catatan pribadi: bawa hasil cek lab darah lengkap dari bulan lalu untuk perbandingan.",
        cells: [
          { k: "Jenis", v: "Kunjungan", s: "Tindak lanjut rutin" },
          { k: "Dokumen terkait", v: "1 berkas", s: "Hasil_Lab_Oct.pdf" },
        ],
        foot: "Terakhir diperbarui oleh Anda",
      },
      {
        id: "meds",
        label: "Obat & Alergi",
        meta: "Status pencatatan mandiri",
        heading: "Amoksisilin (Alergi) · Amlodipine (Aktif)",
        note: "Pisahkan obat yang masih diminum, dihentikan, serta reaksi yang pernah muncul.",
        cells: [
          { k: "Alergi tercatat", v: "Amoksisilin", s: "Reaksi: ruam kulit" },
          { k: "Obat tercatat", v: "Amlodipine 5mg", s: "Status: taking" },
        ],
        foot: "Bukan pengganti anjuran apoteker/dokter",
      },
      {
        id: "docs",
        label: "Dokumen",
        meta: "Bucket privat: medical-documents",
        heading: "Surat Rujukan & Panel Laboratorium",
        note: "Berkas tidak dipublikasikan; pembukaan memakai signed URL bertenggat sesi.",
        cells: [
          { k: "Tipe valid", v: "PDF / JPG / PNG", s: "Validasi MIME & ukuran" },
          { k: "Kepemilikan", v: "Folder per UID", s: "Hapus sinkron DB + storage" },
        ],
        foot: "Akses terikat autentikasi",
      },
    ],
    situationsTag: "KONTEKS NYATA",
    situationsTitle: "Tiga momen di ruang periksa yang sering bikin lupa detail",
    situations: [
      {
        num: "01",
        icon: "clinic",
        title: "Pindah fasilitas atau dokter pengganti",
        desc: "Menyebutkan urutan keluhan, tanggal pemeriksaan terakhir, dan rujukan sebelumnya lebih cepat saat sudah terindeks.",
      },
      {
        num: "02",
        icon: "pill",
        title: "Evaluasi terapi & riwayat obat",
        desc: "Dosis dan frekuensi yang pernah dicoba membantu tenaga medis memahami respons tubuh Anda sebelumnya.",
      },
      {
        num: "03",
        icon: "shield",
        title: "Peringatan alergi yang tidak tercecer",
        desc: "Nama alergen dan tingkat reaksi tetap mudah ditemukan sebelum resep baru ditebus.",
      },
    ],
    compareTag: "PERBANDINGAN",
    compareTitle: "Kenapa tidak cukup mengandalkan chat atau galeri foto?",
    compareCols: ["Aspek", "Chat / Galeri HP", "Sehat Saku"],
    compareRows: [
      [
        "Pencarian riwayat",
        "Tercampur foto meme, struk, dan screenshot",
        "Terpisah per kunjungan, obat, alergi, kondisi",
      ],
      [
        "Konteks lampiran",
        "Jarang terikat tanggal & fasilitas periksa",
        "Terhubung ke akun & relasi kunjungan",
      ],
      [
        "Kontrol akses",
        "Rentan ikut ter-backup/terlihat di perangkat lain",
        "RLS per pengguna + signed URL privat",
      ],
      ["Keterbacaan cepat", "Harus scroll panjang", "Ringkasan angka & status di dashboard"],
    ],
    archTag: "ARSITEKTUR & BATAS",
    archTitle: "Dibangun dengan batasan yang jelas sejak awal",
    archItems: [
      {
        num: "01",
        label: "Row-Level Security",
        val: "Aktif di profiles, medical_visits, conditions, allergies, medications, dan documents.",
      },
      {
        num: "02",
        label: "Integritas relasi",
        val: "Foreign key (visit_id, user_id) mencegah tautan dokumen lintas akun.",
      },
      {
        num: "03",
        label: "Storage hygiene",
        val: "Hapus dokumen membersihkan objek storage sekaligus baris metadata.",
      },
      {
        num: "04",
        label: "Transparansi klinis",
        val: "Arsip mandiri—bukan triage darurat atau alat diagnosis otomatis.",
      },
    ],
    faqTag: "FAQ",
    faqTitle: "Pertanyaan yang sering muncul sebelum mendaftar",
    faqs: [
      {
        q: "Apakah data di Sehat Saku bisa diakses oleh pengguna lain?",
        a: "Tidak. Kebijakan Row-Level Security (RLS) di PostgreSQL membatasi select, insert, update, dan delete hanya untuk baris yang cocok dengan auth.uid() Anda.",
      },
      {
        q: "Format berkas apa saja yang didukung di dokumen medis?",
        a: "PDF, JPG/JPEG, dan PNG dengan batas ukuran maksimal 10 MB per berkas, disimpan di bucket privat.",
      },
      {
        q: "Bagaimana cara mengganti tema terang/gelap dan bahasa di halaman ini?",
        a: "Klik tombol Aksesibilitas di pojok kanan atas untuk membuka popup pengaturan tema (Terang/Gelap) dan bahasa (Indonesia/English).",
      },
    ],
    closingTitle: "Siap menyusun riwayat kesehatan pertama Anda?",
    closingDesc: "Buat akun untuk mulai mencatat kunjungan, obat, alergi, dan dokumen privat.",
    startLink: "Mulai catat →",
  },
  en: {
    eyebrow: "Personal Health Record · Private",
    title: "When a clinician asks about past meds and allergies, your notes are already in your pocket.",
    lead: "Sehat Saku brings visit timelines, lab files, medications, and allergies into one account you manage yourself—no social feed and no diagnostic claims.",
    ctaPrimary: "Create Account",
    ctaSecondary: "Sign In",
    facts: [
      { k: "4 core modules", v: "Visits, docs, meds, allergies" },
      { k: "Data isolation", v: "RLS per user_id in PostgreSQL" },
      { k: "File formats", v: "PDF, JPG, PNG (up to 10 MB)" },
    ],
    specimenTitle: "INTERACTIVE PREVIEW",
    specimenBadge: "Account owner only",
    specimenTabs: [
      {
        id: "visit",
        label: "Visits",
        meta: "Oct 12, 2026 · Primary Care Clinic",
        heading: "Blood pressure check & medication review",
        note: "Personal note: bring last month's complete blood count for side-by-side comparison.",
        cells: [
          { k: "Category", v: "Visit", s: "Routine follow-up" },
          { k: "Linked file", v: "1 document", s: "Lab_Result_Oct.pdf" },
        ],
        foot: "Last updated by you",
      },
      {
        id: "meds",
        label: "Meds & Allergies",
        meta: "Self-recorded status",
        heading: "Amoxicillin (Allergy) · Amlodipine (Active)",
        note: "Separate active medications, stopped courses, and previously recorded reactions.",
        cells: [
          { k: "Recorded allergy", v: "Amoxicillin", s: "Reaction: skin rash" },
          { k: "Medication", v: "Amlodipine 5mg", s: "Status: taking" },
        ],
        foot: "Not a substitute for pharmacist/doctor advice",
      },
      {
        id: "docs",
        label: "Documents",
        meta: "Private bucket: medical-documents",
        heading: "Referral Letters & Lab Panels",
        note: "Files are not public; viewing uses time-limited signed URLs for your session.",
        cells: [
          { k: "Valid types", v: "PDF / JPG / PNG", s: "MIME & size checks" },
          { k: "Ownership", v: "Per-UID prefix", s: "Synced DB + storage delete" },
        ],
        foot: "Auth-bound access",
      },
    ],
    situationsTag: "REAL CONTEXT",
    situationsTitle: "Three exam-room moments where details easily slip",
    situations: [
      {
        num: "01",
        icon: "clinic",
        title: "Switching clinics or seeing a covering doctor",
        desc: "Recalling symptom order, last visit dates, and prior referrals is faster when indexed.",
      },
      {
        num: "02",
        icon: "pill",
        title: "Therapy review & medication history",
        desc: "Dosages and schedules you previously tried help clinicians interpret past responses.",
      },
      {
        num: "03",
        icon: "shield",
        title: "Allergy alerts that stay visible",
        desc: "Triggers and reaction severity stay easy to verify before a new prescription is filled.",
      },
    ],
    compareTag: "COMPARISON",
    compareTitle: "Why chats and camera rolls fall short",
    compareCols: ["Aspect", "Chats / Camera Roll", "Sehat Saku"],
    compareRows: [
      [
        "History retrieval",
        "Buried under memes, receipts, screenshots",
        "Separated by visit, med, allergy, condition",
      ],
      [
        "Attachment context",
        "Rarely tied to date & facility",
        "Scoped to account & visit foreign keys",
      ],
      [
        "Access control",
        "Prone to stray backups/exports",
        "Per-user RLS + private signed URLs",
      ],
      ["At-a-glance clarity", "Endless scrolling", "Counts & status in the dashboard"],
    ],
    archTag: "ARCHITECTURE & LIMITS",
    archTitle: "Built with explicit boundaries from day one",
    archItems: [
      {
        num: "01",
        label: "Row-Level Security",
        val: "Enabled across profiles, medical_visits, conditions, allergies, medications, and documents.",
      },
      {
        num: "02",
        label: "Relational integrity",
        val: "Composite foreign key (visit_id, user_id) prevents cross-account linking.",
      },
      {
        num: "03",
        label: "Storage hygiene",
        val: "Document deletion removes storage objects alongside metadata rows.",
      },
      {
        num: "04",
        label: "Clinical scope",
        val: "Personal archive—not emergency triage or automated diagnosis.",
      },
    ],
    faqTag: "FAQ",
    faqTitle: "Common questions before signing up",
    faqs: [
      {
        q: "Can other users read my Sehat Saku records?",
        a: "No. PostgreSQL Row-Level Security (RLS) restricts reads and writes to rows matching your authenticated auth.uid().",
      },
      {
        q: "Which medical document formats are supported?",
        a: "PDF, JPG/JPEG, and PNG up to 10 MB per file, stored inside a private bucket.",
      },
      {
        q: "How do I switch light/dark theme or language here?",
        a: "Open the Accessibility button in the top-right bar to toggle Light/Dark theme and Indonesian/English.",
      },
    ],
    closingTitle: "Ready to organize your first health record?",
    closingDesc: "Create an account to start logging visits, medications, allergies, and private files.",
    startLink: "Start logging →",
  },
};

export default function HomePage() {
  const [lang, setLang] = useState("id");
  const [activeTab, setActiveTab] = useState("visit");
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("ss-lang");
    if (saved === "en" || saved === "id") setLang(saved);

    function onLangChange(e) {
      const next = e.detail;
      if (next === "en" || next === "id") setLang(next);
    }
    window.addEventListener("ss-lang-change", onLangChange);
    return () => window.removeEventListener("ss-lang-change", onLangChange);
  }, []);

  const t = COPY[lang] || COPY.id;
  const currentSpecimen =
    t.specimenTabs.find((tab) => tab.id === activeTab) || t.specimenTabs[0];

  return (
    <div className="lp-wrap">
      {/* HERO */}
      <section className="lp-hero lp-hero-enter" aria-labelledby="lp-hero-title">
        <div className="lp-hero-main">
          <div>
            <span className="eyebrow lp-stagger" style={{ "--stagger": "0ms" }}>
              {t.eyebrow}
            </span>
            <h1
              id="lp-hero-title"
              className="lp-hero-title lp-stagger"
              style={{ "--stagger": "70ms" }}
            >
              {t.title}
            </h1>
            <p className="lp-hero-sub lp-stagger" style={{ "--stagger": "140ms" }}>
              {t.lead}
            </p>

            <div className="lp-cta-row lp-stagger" style={{ "--stagger": "210ms" }}>
              <Link href="/register" className="btn btn-primary lp-cta-primary">
                {t.ctaPrimary}
              </Link>
              <Link href="/login" className="btn btn-secondary">
                {t.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="lp-facts lp-stagger" style={{ "--stagger": "280ms" }}>
            {t.facts.map((f) => (
              <div key={f.k} className="lp-fact">
                <strong>{f.k}</strong>
                <span>{f.v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* INTERACTIVE SPECIMEN */}
        <aside
          className="lp-card-preview lp-stagger"
          style={{ "--stagger": "180ms" }}
          aria-label={t.specimenTitle}
        >
          <div className="lp-preview-head">
            <span className="lp-preview-kicker">{t.specimenTitle}</span>
            <span className="badge">{t.specimenBadge}</span>
          </div>

          <div className="lp-specimen-tabs" role="tablist">
            {t.specimenTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.id === currentSpecimen.id}
                onClick={() => setActiveTab(tab.id)}
                className={
                  tab.id === currentSpecimen.id
                    ? "lp-specimen-tab lp-specimen-tab-active"
                    : "lp-specimen-tab"
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div key={currentSpecimen.id} className="lp-preview-visit" role="tabpanel">
            <div className="visit-meta">{currentSpecimen.meta}</div>
            <div className="visit-title">{currentSpecimen.heading}</div>
            <p className="muted" style={{ marginTop: "6px" }}>
              {currentSpecimen.note}
            </p>
          </div>

          <div className="lp-preview-grid">
            {currentSpecimen.cells.map((cell) => (
              <div key={cell.k} className="lp-mini-box">
                <span className="lp-mini-k">{cell.k}</span>
                <strong className="lp-mini-v">{cell.v}</strong>
                <span className="lp-mini-s">{cell.s}</span>
              </div>
            ))}
          </div>

          <div className="lp-preview-foot">
            <span>{currentSpecimen.foot}</span>
            <Link href="/register" className="lp-inline-link">
              {t.startLink}
            </Link>
          </div>
        </aside>
      </section>

      {/* REAL CONTEXT */}
      <RevealOnScroll as="section" className="lp-section" delayMs={0}>
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.situationsTag}</span>
          <h2 id="lp-why-title" className="title-lg">
            {t.situationsTitle}
          </h2>
        </div>

        <div className="lp-situation-grid">
          {t.situations.map((item, i) => (
            <RevealOnScroll
              key={item.num}
              as="article"
              className="lp-situation-item"
              delayMs={i * 75}
            >
              <div className="lp-situation-top">
                <span className="lp-num">{item.num}</span>
                <span className="lp-icon-badge">
                  <SituationIcon kind={item.icon} />
                </span>
              </div>
              <h3 className="title-md">{item.title}</h3>
              <p className="muted">{item.desc}</p>
            </RevealOnScroll>
          ))}
        </div>
      </RevealOnScroll>

      {/* FULL-WIDTH CLEAN COMPARISON */}
      <RevealOnScroll as="section" className="lp-section" delayMs={40}>
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.compareTag}</span>
          <h2 id="lp-compare-title" className="title-lg">
            {t.compareTitle}
          </h2>
        </div>

        <div className="lp-table-wrap lp-table-clean">
          <table className="lp-table">
            <thead>
              <tr>
                {t.compareCols.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {t.compareRows.map((row) => (
                <tr key={row[0]}>
                  <td>
                    <strong>{row[0]}</strong>
                  </td>
                  <td className="muted">{row[1]}</td>
                  <td className="lp-table-accent">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RevealOnScroll>

      {/* ARCHITECTURE & LIMITS */}
      <RevealOnScroll as="section" className="lp-section" delayMs={40}>
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.archTag}</span>
          <h2 id="lp-arch-title" className="title-lg">
            {t.archTitle}
          </h2>
        </div>

        <ol className="lp-arch-list">
          {t.archItems.map((item) => (
            <li key={item.label} className="lp-arch-item">
              <span className="lp-arch-num">{item.num}</span>
              <div>
                <div className="lp-arch-label">{item.label}</div>
                <p className="lp-arch-desc">{item.val}</p>
              </div>
            </li>
          ))}
        </ol>
      </RevealOnScroll>

      {/* FAQ ACCORDION */}
      <RevealOnScroll as="section" className="lp-section" delayMs={40}>
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.faqTag}</span>
          <h2 id="lp-faq-title" className="title-lg">
            {t.faqTitle}
          </h2>
        </div>

        <div className="lp-faq-list">
          {t.faqs.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q} className="lp-faq-item">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className="lp-faq-trigger"
                >
                  <span>{item.q}</span>
                  <span aria-hidden="true" className="lp-faq-icon">
                    {expanded ? "−" : "+"}
                  </span>
                </button>
                {expanded && <p className="lp-faq-body">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </RevealOnScroll>

      {/* FINAL CTA BANNER */}
      <RevealOnScroll as="section" className="lp-closing-wrap" delayMs={60}>
        <div className="lp-closing">
          <div>
            <h2 className="title-lg">{t.closingTitle}</h2>
            <p className="muted">{t.closingDesc}</p>
          </div>
          <div className="lp-cta-row">
            <Link href="/register" className="btn btn-primary lp-cta-primary">
              {t.ctaPrimary}
            </Link>
            <Link href="/login" className="btn btn-outline-stroke">
              {t.ctaSecondary}
            </Link>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
}