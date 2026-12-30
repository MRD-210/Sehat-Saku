"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../components/RevealOnScroll";

const COPY = {
  id: {
    hero: {
      eyebrow: "Riwayat Kesehatan Pribadi · Terpusat",
      title: "Kelola riwayat kesehatan pribadi dalam satu saku, tanpa map fisik.",
      lead: "Sehat Saku menyatukan catatan kunjungan, berkas, obat, dan alergi agar Anda tidak perlu lagi membawa tumpukan dokumen kertas saat pindah fasilitas kesehatan.",
      ctaPrimary: "Daftar",
      ctaSecondary: "Masuk",
      pillars: [
        { k: "Tanpa berkas fisik", v: "Arsip terpusat saat pindah fasyankes" },
        { k: "Kontrol pemilik", v: "Izin akses & kode di tangan Anda" },
        { k: "Batas klinis jujur", v: "Bukan alat diagnosis atau triage" },
      ],
    },
    specimen: {
      label: "RINGKASAN SAKU",
      badge: "Privat",
      tabs: [
        {
          id: "identity",
          tab: "Identitas",
          meta: "RM-2026-014 · Gol. Darah O+",
          title: "Profil Dasar & Rujukan",
          desc: "Jaminan aktif, fasyankes utama, surat rujukan, dan kontak darurat tersimpan berdampingan.",
          cells: [
            { k: "Fasyankes", v: "RSUD / Klinik", s: "Rujukan aktif" },
            { k: "Kontak darurat", v: "2 kontak", s: "Siap dibuka" },
          ],
        },
        {
          id: "records",
          tab: "Riwayat",
          meta: "Resume · Lab · Imunisasi",
          title: "Dokumen & Daftar Obat",
          desc: "Hasil radiologi, alergi tercatat, diagnosis/tindakan, serta unggahan PDF/JPG/PNG.",
          cells: [
            { k: "Alergi", v: "Tercatat", s: "Status & reaksi" },
            { k: "Berkas", v: "Privat", s: "Akses per akun" },
          ],
        },
        {
          id: "consent",
          tab: "Akses",
          meta: "Interoperabilitas & Consent",
          title: "Persetujuan Lintas Fasyankes",
          desc: "Atur izin berbagi ringkasan atau kode akses sementara saat konsultasi dengan nakes.",
          cells: [
            { k: "Ekosistem", v: "SATUSEHAT", s: "Arah selaras" },
            { k: "Revokasi", v: "Kapan saja", s: "Kontrol penuh" },
          ],
        },
      ],
    },
    sections: {
      identity: {
        tag: "01 · IDENTITAS & INFORMASI DASAR PASIEN",
        title: "Profil yang siap menjawab formulir awal di loket maupun IGD",
        desc: "Satu profil terstruktur menampung nomor rekam medis, identitas dasar, golongan darah, informasi asuransi/kelayakan, rujukan, fasyankes terdaftar, dan kontak darurat.",
        items: [
          "Nomor rekam medis & identitas dasar",
          "Golongan darah & catatan kelayakan/asuransi",
          "Rujukan, fasyankes utama & kontak darurat",
        ],
      },
      records: {
        tag: "02 · RINGKASAN RIWAYAT & DOKUMEN MEDIS",
        title: "Resume, hasil penunjang, dan catatan terapi dalam satu kronologi",
        desc: "Akses cepat ke resume medis, hasil lab/radiologi, daftar obat, alergi, diagnosis/tindakan, serta imunisasi dan unggahan dokumen tanpa tercecer di obrolan.",
        items: [
          "Resume medis, diagnosis & tindakan",
          "Hasil lab/radiologi & unggahan berkas",
          "Daftar obat, alergi & riwayat imunisasi",
        ],
      },
      interop: {
        tag: "03 · INTEROPERABILITAS & PERSETUJUAN AKSES (CONSENT)",
        title: "Pertukaran data yang menghormati batas izin Anda",
        desc: "Dirancang agar selaras dengan arah pertukaran data lintas fasyankes (seperti ekosistem SATUSEHAT), dengan kendali eksplisit atas izin atau kode akses untuk tenaga kesehatan.",
        items: [
          { label: "Posisi ekosistem", val: "Menyiapkan struktur data yang rapi untuk pertukaran lintas fasyankes." },
          { label: "Kode & durasi izin", val: "Anda menentukan kapan ringkasan dibuka dan kapan akses dicabut." },
          { label: "Jejak transparansi", val: "Memisahkan catatan mandiri pengguna dari dokumen resmi fasilitas." },
        ],
      },
      security: {
        tag: "04 · KEAMANAN & PRIVASI DATA",
        title: "Enkripsi, autentikasi berlapis, dan isolasi antar-pengguna",
        desc: "Setiap catatan dan berkas dikunci pada akun pemiliknya dengan isolasi data antar-pengguna, sesi autentikasi terjaga, serta jalur kebijakan yang jelas.",
        links: [
          { label: "Kebijakan Privasi", href: "/login#privacy" },
          { label: "Syarat & Ketentuan", href: "/register#terms" },
        ],
      },
      steps: {
        tag: "05 · ALUR CARA KERJA SINGKAT",
        title: "Empat langkah dari pendaftaran hingga siap dibawa periksa",
        list: [
          { n: "1", title: "Daftar & verifikasi", desc: "Buat akun dan konfirmasi email untuk mengaktifkan ruang pribadi." },
          { n: "2", title: "Lengkapi profil & unggah berkas", desc: "Isi identitas dasar, kontak darurat, lalu unggah hasil lab atau rujukan." },
          { n: "3", title: "Kelola obat & alergi", desc: "Perbarui status konsumsi obat, dosis, dan reaksi alergi yang pernah dialami." },
          { n: "4", title: "Bagikan ringkasan saat kunjungan", desc: "Tunjukkan ringkasan atau atur persetujuan akses saat bertemu tenaga kesehatan." },
        ],
      },
      comms: {
        tag: "06 · KOMUNIKASI & LAYANAN DASAR",
        title: "Catatan janji temu, tindak lanjut, dan permintaan layanan",
        desc: "Simpan jadwal kontrol berikutnya, pertanyaan untuk dokter, catatan tindak lanjut setelah pulang, serta draf permintaan layanan dengan penyedia layanan kesehatan.",
      },
      emergency: {
        tag: "07 · KESIAPAN DARURAT & BATASAN KLINIS",
        title: "Batas yang jujur, posisi data kritis yang jelas",
        desc: "Sehat Saku bukan pengganti diagnosis medis, konsultasi dokter, maupun triage darurat. Dalam situasi gawat darurat, hubungi layanan darurat setempat; data kritis seperti golongan darah, alergi berat, dan kontak darurat diposisikan agar mudah diakses di profil.",
      },
      roadmap: {
        tag: "08 · FITUR LANJUTAN / ROADMAP",
        title: "Dipisahkan tegas dari fitur inti yang sudah aktif",
        note: "Modul berikut berada pada tahap rencana/pengembangan lanjutan agar tidak mengaburkan fungsi arsip inti:",
        items: [
          "Pengingat obat terjadwal",
          "Sinkronisasi wearable",
          "Telehealth / konsultasi jarak jauh",
          "Self-screening terpandu",
          "Analitik risiko lanjutan",
        ],
      },
      faq: {
        tag: "09 · FAQ & BANTUAN",
        title: "Jawaban singkat untuk keberatan umum",
        items: [
          {
            q: "Bagaimana keamanan dan hak akses data saya dijaga?",
            a: "Akses dibatasi melalui autentikasi dan aturan kepemilikan per pengguna (RLS), sehingga akun lain tidak dapat membaca catatan atau berkas privat Anda.",
          },
          {
            q: "Apakah saya bisa mengekspor atau menghapus data dan akun?",
            a: "Ya, arsip pribadi ditujukan untuk kendali pemilik akun; penghapusan catatan/dokumen tersedia di dashboard dan alur penghapusan akun dikelola bertahap.",
          },
          {
            q: "Ke mana saya menghubungi bantuan atau membaca tautan legal?",
            a: "Gunakan kontak bantuan cs@sehatsaku.id untuk kendala teknis, serta tautan Kebijakan Privasi dan Syarat & Ketentuan di bagian bawah.",
          },
        ],
      },
      closing: {
        title: "Siap menyusun riwayat kesehatan pertama Anda?",
        desc: "Buat akun untuk mulai mencatat kunjungan, obat, alergi, dan dokumen privat.",
        ctaPrimary: "Buat Akun",
        ctaSecondary: "Masuk",
      },
    },
  },
  en: {
    hero: {
      eyebrow: "Personal Health Record · Centralized",
      title: "Keep your personal health history in one pocket—no physical binders.",
      lead: "Sehat Saku brings visits, files, medications, and allergies together so you no longer carry stacks of paper when switching care facilities.",
      ctaPrimary: "Sign Up",
      ctaSecondary: "Sign In",
      pillars: [
        { k: "No paper binders", v: "Centralized archive across clinics" },
        { k: "Owner control", v: "Permissions & codes on your terms" },
        { k: "Honest boundaries", v: "Not diagnosis or emergency triage" },
      ],
    },
    specimen: {
      label: "POCKET SUMMARY",
      badge: "Private",
      tabs: [
        {
          id: "identity",
          tab: "Identity",
          meta: "MR-2026-014 · Blood Type O+",
          title: "Core Profile & Referrals",
          desc: "Coverage details, primary facility, referral letters, and emergency contacts side by side.",
          cells: [
            { k: "Facility", v: "Clinic / Hosp.", s: "Active referral" },
            { k: "Emergency", v: "2 contacts", s: "Quick access" },
          ],
        },
        {
          id: "records",
          tab: "Records",
          meta: "Summary · Labs · Vaccines",
          title: "Documents & Med List",
          desc: "Imaging reports, recorded allergies, diagnoses/procedures, and PDF/JPG/PNG uploads.",
          cells: [
            { k: "Allergies", v: "Logged", s: "Status & reaction" },
            { k: "Files", v: "Private", s: "Account-scoped" },
          ],
        },
        {
          id: "consent",
          tab: "Consent",
          meta: "Interoperability & Access",
          title: "Cross-Facility Approval",
          desc: "Manage summary sharing or temporary access codes for clinicians during visits.",
          cells: [
            { k: "Ecosystem", v: "SATUSEHAT", s: "Aligned direction" },
            { k: "Revocation", v: "Anytime", s: "Full control" },
          ],
        },
      ],
    },
    sections: {
      identity: {
        tag: "01 · PATIENT IDENTITY & CORE DETAILS",
        title: "A profile ready for intake desks and urgent check-ins",
        desc: "Stores medical record numbers, core demographics, blood type, insurance/eligibility notes, referrals, primary facilities, and emergency contacts.",
        items: [
          "Medical record number & core identity",
          "Blood type & insurance/eligibility notes",
          "Referrals, primary facility & emergency contacts",
        ],
      },
      records: {
        tag: "02 · MEDICAL HISTORY & DOCUMENT SUMMARY",
        title: "Summaries, diagnostics, and therapy notes in one timeline",
        desc: "Fast access to medical summaries, lab/radiology results, medications, allergies, diagnoses/procedures, immunizations, and uploaded documents.",
        items: [
          "Medical summaries, diagnoses & procedures",
          "Lab/radiology results & file uploads",
          "Medications, allergies & immunizations",
        ],
      },
      interop: {
        tag: "03 · INTEROPERABILITY & CONSENT",
        title: "Data exchange that respects explicit permission",
        desc: "Aligned toward cross-facility exchange (such as the SATUSEHAT ecosystem) with user-controlled permissions or access codes for clinicians.",
        items: [
          { label: "Ecosystem stance", val: "Structured records prepared for cross-facility exchange." },
          { label: "Codes & scope", val: "You decide when summaries are shared and when access ends." },
          { label: "Source clarity", val: "Keeps self-entered notes distinct from official clinic records." },
        ],
      },
      security: {
        tag: "04 · SECURITY & DATA PRIVACY",
        title: "Encryption, layered auth, and cross-user isolation",
        desc: "Records and files stay scoped to the owning account with user isolation, protected sessions, and clear policy links.",
        links: [
          { label: "Privacy Policy", href: "/login#privacy" },
          { label: "Terms & Conditions", href: "/register#terms" },
        ],
      },
      steps: {
        tag: "05 · HOW IT WORKS",
        title: "Four steps from sign-up to clinic readiness",
        list: [
          { n: "1", title: "Sign up & verify", desc: "Create an account and confirm email to activate your space." },
          { n: "2", title: "Complete profile & upload", desc: "Add core identity, emergency contacts, labs, and referrals." },
          { n: "3", title: "Manage meds & allergies", desc: "Track active/stopped medications, dosages, and reactions." },
          { n: "4", title: "Share at your visit", desc: "Present your summary or consent code with your clinician." },
        ],
      },
      comms: {
        tag: "06 · COMMUNICATION & BASIC SERVICES",
        title: "Appointments, follow-ups, and service requests",
        desc: "Keep upcoming visit dates, questions for clinicians, post-visit notes, and service request drafts with care providers.",
      },
      emergency: {
        tag: "07 · EMERGENCY READINESS & CLINICAL LIMITS",
        title: "Clear boundaries, visible critical details",
        desc: "Sehat Saku does not replace diagnosis, medical advice, or emergency triage. In emergencies, contact local emergency services; blood type, severe allergies, and emergency contacts sit up front for fast reference.",
      },
      roadmap: {
        tag: "08 · ROADMAP / ADVANCED MODULES",
        title: "Clearly separated from active core features",
        note: "Planned or future modules—not mixed into the active core archive:",
        items: [
          "Scheduled medication reminders",
          "Wearable sync",
          "Telehealth visits",
          "Guided self-screening",
          "Risk analytics",
        ],
      },
      faq: {
        tag: "09 · FAQ & SUPPORT",
        title: "Short answers to common objections",
        items: [
          {
            q: "How are security and access rights enforced?",
            a: "Per-user ownership and authentication rules restrict access so other accounts cannot read your records or private files.",
          },
          {
            q: "Can I export or delete my data and account?",
            a: "Record and document removal are available in the workspace, while full account deletion follows staged verification.",
          },
          {
            q: "Where can I reach support or legal links?",
            a: "Contact cs@sehatsaku.id for technical help, and review Privacy Policy and Terms & Conditions below.",
          },
        ],
      },
      closing: {
        title: "Ready to organize your first health record?",
        desc: "Create an account to start logging visits, medications, allergies, and private documents.",
        ctaPrimary: "Create Account",
        ctaSecondary: "Sign In",
      },
    },
  },
};

export default function HomePage() {
  const [lang, setLang] = useState("id");
  const [activeTab, setActiveTab] = useState("identity");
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
  const spec = t.specimen.tabs.find((x) => x.id === activeTab) || t.specimen.tabs[0];

  return (
    <div className="lp-wrap">
      {/* 1. HERO & PROPOSISI NILAI INTI */}
      <section className="lp-hero lp-hero-enter" aria-labelledby="lp-hero-title">
        <div className="lp-hero-main">
          <div>
            <span className="eyebrow lp-stagger" style={{ "--stagger": "0ms" }}>
              {t.hero.eyebrow}
            </span>
            <h1 id="lp-hero-title" className="lp-hero-title lp-stagger" style={{ "--stagger": "70ms" }}>
              {t.hero.title}
            </h1>
            <p className="lp-hero-sub lp-stagger" style={{ "--stagger": "140ms" }}>
              {t.hero.lead}
            </p>
            <div className="lp-cta-row lp-stagger" style={{ "--stagger": "210ms" }}>
              <Link href="/register" className="btn btn-primary lp-cta-primary">
                {t.hero.ctaPrimary}
              </Link>
              <Link href="/login" className="btn btn-secondary">
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="lp-facts lp-stagger" style={{ "--stagger": "280ms" }}>
            {t.hero.pillars.map((p) => (
              <div key={p.k} className="lp-fact">
                <strong>{p.k}</strong>
                <span>{p.v}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="lp-card-preview lp-stagger" style={{ "--stagger": "180ms" }}>
          <div className="lp-preview-head">
            <span className="lp-preview-kicker">{t.specimen.label}</span>
            <span className="badge">{t.specimen.badge}</span>
          </div>
          <div className="lp-specimen-tabs" role="tablist">
            {t.specimen.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tab.id === spec.id}
                onClick={() => setActiveTab(tab.id)}
                className={tab.id === spec.id ? "lp-specimen-tab lp-specimen-tab-active" : "lp-specimen-tab"}
              >
                {tab.tab}
              </button>
            ))}
          </div>
          <div key={spec.id} className="lp-preview-visit" role="tabpanel">
            <div className="visit-meta">{spec.meta}</div>
            <div className="visit-title">{spec.title}</div>
            <p className="muted" style={{ marginTop: "6px" }}>{spec.desc}</p>
          </div>
          <div className="lp-preview-grid">
            {spec.cells.map((c) => (
              <div key={c.k} className="lp-mini-box">
                <span className="lp-mini-k">{c.k}</span>
                <strong className="lp-mini-v">{c.v}</strong>
                <span className="lp-mini-s">{c.s}</span>
              </div>
            ))}
          </div>
        </aside>
      </section>

      {/* 2. IDENTITAS PASIEN & 3. RINGKASAN RIWAYAT & DOKUMEN */}
      <RevealOnScroll as="section" className="lp-situation-grid">
        <article className="lp-situation-item">
          <span className="lp-section-tag">{t.sections.identity.tag}</span>
          <h2 className="title-md">{t.sections.identity.title}</h2>
          <p className="muted" style={{ marginBottom: "12px" }}>{t.sections.identity.desc}</p>
          <ul className="muted" style={{ margin: 0, paddingLeft: "18px" }}>
            {t.sections.identity.items.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </article>

        <article className="lp-situation-item">
          <span className="lp-section-tag">{t.sections.records.tag}</span>
          <h2 className="title-md">{t.sections.records.title}</h2>
          <p className="muted" style={{ marginBottom: "12px" }}>{t.sections.records.desc}</p>
          <ul className="muted" style={{ margin: 0, paddingLeft: "18px" }}>
            {t.sections.records.items.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </article>
      </RevealOnScroll>

      {/* 4. INTEROPERABILITAS & CONSENT + 5. KEAMANAN & PRIVASI */}
      <RevealOnScroll as="section" className="lp-split-band">
        <div className="panel">
          <span className="lp-section-tag">{t.sections.interop.tag}</span>
          <h2 className="title-lg">{t.sections.interop.title}</h2>
          <p className="muted" style={{ marginBottom: "14px" }}>{t.sections.interop.desc}</p>
          <dl className="lp-arch-list" style={{ gridTemplateColumns: "1fr" }}>
            {t.sections.interop.items.map((row) => (
              <div key={row.label} className="lp-arch-item">
                <div>
                  <div className="lp-arch-label">{row.label}</div>
                  <p className="lp-arch-desc">{row.val}</p>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div className="panel lp-arch-panel">
          <span className="lp-section-tag">{t.sections.security.tag}</span>
          <h2 className="title-lg">{t.sections.security.title}</h2>
          <p className="muted" style={{ marginBottom: "18px" }}>{t.sections.security.desc}</p>
          <div className="lp-cta-row">
            {t.sections.security.links.map((lnk) => (
              <Link key={lnk.href} href={lnk.href} className="btn btn-secondary">
                {lnk.label}
              </Link>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      {/* 6. ALUR CARA KERJA SINGKAT */}
      <RevealOnScroll as="section" className="lp-section">
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.sections.steps.tag}</span>
          <h2 className="title-lg">{t.sections.steps.title}</h2>
        </div>
        <ol className="lp-arch-list">
          {t.sections.steps.list.map((s) => (
            <li key={s.n} className="lp-arch-item">
              <span className="lp-arch-num">0{s.n}</span>
              <div>
                <div className="lp-arch-label">{s.title}</div>
                <p className="lp-arch-desc">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </RevealOnScroll>

      {/* 7. KOMUNIKASI & LAYANAN DASAR + 8. KESIAPAN DARURAT & BATASAN */}
      <RevealOnScroll as="section" className="lp-situation-grid">
        <article className="lp-situation-item">
          <span className="lp-section-tag">{t.sections.comms.tag}</span>
          <h2 className="title-md">{t.sections.comms.title}</h2>
          <p className="muted">{t.sections.comms.desc}</p>
        </article>
        <article className="lp-situation-item">
          <span className="lp-section-tag">{t.sections.emergency.tag}</span>
          <h2 className="title-md">{t.sections.emergency.title}</h2>
          <p className="muted">{t.sections.emergency.desc}</p>
        </article>
      </RevealOnScroll>

      {/* 9. FITUR LANJUTAN / ROADMAP */}
      <RevealOnScroll as="section" className="panel">
        <span className="lp-section-tag">{t.sections.roadmap.tag}</span>
        <h2 className="title-lg">{t.sections.roadmap.title}</h2>
        <p className="muted" style={{ marginBottom: "14px" }}>{t.sections.roadmap.note}</p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {t.sections.roadmap.items.map((item) => (
            <span key={item} className="badge">{item}</span>
          ))}
        </div>
      </RevealOnScroll>

      {/* 10. FAQ & PENUTUP CTA */}
      <RevealOnScroll as="section" className="lp-section">
        <div className="lp-section-head">
          <span className="lp-section-tag">{t.sections.faq.tag}</span>
          <h2 className="title-lg">{t.sections.faq.title}</h2>
        </div>
        <div className="lp-faq-list">
          {t.sections.faq.items.map((item, idx) => {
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
                  <span aria-hidden="true" className="lp-faq-icon">{expanded ? "−" : "+"}</span>
                </button>
                <div className={`lp-faq-collapse ${expanded ? "is-open" : ""}`}>
                  <div className="lp-faq-collapse-inner">
                    <p className="lp-faq-body">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lp-closing-wrap">
          <div className="lp-closing" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="title-lg" style={{ marginBottom: "6px" }}>
                {t.sections.closing.title}
              </h2>
              <p className="muted">{t.sections.closing.desc}</p>
            </div>
            <div className="lp-cta-row">
              <Link href="/register" className="btn btn-primary lp-cta-primary">
                {t.sections.closing.ctaPrimary}
              </Link>
              <Link href="/login" className="btn btn-outline-stroke">
                {t.sections.closing.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </div>
  );
}