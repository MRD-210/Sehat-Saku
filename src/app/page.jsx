"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RevealOnScroll from "../components/RevealOnScroll";

const COPY = {
  id: {
    hero: {
      eyebrow: "Catatan Kesehatan Pribadi · Satu Saku",
      title: "Kelola riwayat kesehatan pribadi dalam satu saku, tanpa map fisik.",
      lead: "Sehat Saku menyatukan catatan kunjungan, berkas medis, daftar obat, alergi, tanda vital, dan ringkasan darurat agar mudah dibawa saat periksa atau pindah fasilitas kesehatan.",
      ctaPrimary: "Daftar",
      ctaSecondary: "Masuk",
      pillars: [
        { k: "Tanpa berkas fisik", v: "Arsip rapi saat pindah fasyankes" },
        { k: "Siap saat kontrol", v: "Obat, alergi, & jadwal tersusun jelas" },
        { k: "Ringkasan darurat", v: "Unduh atau salin kapan saja" },
      ],
    },
    specimen: {
      label: "RINGKASAN SAKU",
      badge: "Contoh",
      tabs: [
        {
          id: "identity",
          tab: "Identitas",
          meta: "RM-2026-014 · Gol. Darah O+",
          title: "Profil Dasar & Kontak Darurat",
          desc: "Golongan darah, fasilitas kesehatan utama, dan nomor kontak darurat tersimpan berdampingan.",
          cells: [
            { k: "Gol. Darah", v: "O+", s: "Siap dilihat" },
            { k: "Kontak darurat", v: "2 kontak", s: "Tersimpan rapi" },
          ],
        },
        {
          id: "records",
          tab: "Riwayat",
          meta: "Kunjungan · Lab · Imunisasi",
          title: "Dokumen & Daftar Obat",
          desc: "Catatan pemeriksaan, hasil lab/radiologi, alergi, serta unggahan PDF, JPG, dan PNG.",
          cells: [
            { k: "Alergi", v: "Tercatat", s: "Tingkat & reaksi" },
            { k: "Obat", v: "Terjadwal", s: "Dosis & pengingat" },
          ],
        },
        {
          id: "summary",
          tab: "Darurat",
          meta: "Ringkasan Siap Pakai",
          title: "Kartu Kesehatan Cepat",
          desc: "Unduh file .TXT atau salin ringkasan kesehatan Anda untuk dibawa ke klinik maupun IGD.",
          cells: [
            { k: "Format", v: "Teks / .TXT", s: "Mudah dibaca" },
            { k: "Tanda vital", v: "Tercatat", s: "Tensi, nadi, suhu" },
          ],
        },
      ],
    },
    sections: {
      identity: {
        tag: "01 · IDENTITAS & INFORMASI DASAR",
        title: "Profil yang siap menjawab formulir awal di loket maupun IGD",
        desc: "Satu profil terstruktur menampung nama lengkap, nomor telepon, golongan darah, catatan penting, serta kontak darurat yang mudah diakses saat dibutuhkan.",
        items: [
          "Nama lengkap & nomor telepon aktif",
          "Golongan darah & catatan darurat",
          "Nama & nomor kontak darurat",
        ],
      },
      records: {
        tag: "02 · RINGKASAN RIWAYAT & DOKUMEN MEDIS",
        title: "Catatan kunjungan, hasil penunjang, dan terapi dalam satu kronologi",
        desc: "Akses cepat ke riwayat kunjungan, hasil lab/radiologi, daftar obat, alergi, kondisi kesehatan, dan unggahan dokumen tanpa tercecer di galeri atau obrolan.",
        items: [
          "Catatan kunjungan, diagnosis & jadwal kontrol",
          "Hasil lab/radiologi & unggahan PDF/JPG/PNG",
          "Daftar obat, alergi & kondisi kesehatan",
        ],
      },
      vitals: {
        tag: "03 · TANDA VITAL & PEMANTAUAN MANDIRI",
        title: "Catat hasil pemeriksaan rutin di rumah dengan rapi",
        desc: "Simpan riwayat pengukuran harian seperti tekanan darah, denyut nadi, berat badan, dan suhu tubuh lengkap dengan tanggal serta catatan singkat.",
        items: [
          { label: "Tekanan darah & nadi", val: "Catat sistolik, diastolik, serta denyut nadi per menit." },
          { label: "Berat badan & suhu", val: "Pantau perubahan berat badan dan suhu tubuh dari waktu ke waktu." },
          { label: "Catatan waktu", val: "Setiap pengukuran menyimpan tanggal dan waktu pencatatan." },
        ],
      },
      summary: {
        tag: "04 · RINGKASAN DARURAT SIAP UNDUH",
        title: "Bawa informasi penting dalam format yang ringkas",
        desc: "Sehat Saku merangkum golongan darah, kontak darurat, alergi, obat yang sedang digunakan, dan kondisi kesehatan ke dalam satu ringkasan yang bisa langsung disalin atau diunduh.",
      },
      steps: {
        tag: "05 · ALUR CARA KERJA SINGKAT",
        title: "Empat langkah dari pendaftaran hingga siap dibawa periksa",
        list: [
          { n: "1", title: "Daftar & masuk", desc: "Buat akun Sehat Saku untuk mulai menyimpan catatan kesehatan Anda." },
          { n: "2", title: "Lengkapi profil & unggah berkas", desc: "Isi informasi dasar, kontak darurat, lalu unggah hasil lab atau rujukan." },
          { n: "3", title: "Kelola obat, alergi & vital", desc: "Perbarui status obat, dosis, jam pengingat, reaksi alergi, dan tanda vital." },
          { n: "4", title: "Unduh ringkasan saat kunjungan", desc: "Tunjukkan atau salin ringkasan darurat saat bertemu tenaga kesehatan." },
        ],
      },
      comms: {
        tag: "06 · JADWAL KONTROL & TINDAK LANJUT",
        title: "Catatan janji temu dan tindak lanjut setelah berobat",
        desc: "Simpan tanggal kontrol berikutnya, nama fasilitas kesehatan, ringkasan hasil pemeriksaan, dan catatan pribadi agar tidak terlewat saat kunjungan ulang.",
      },
      emergency: {
        tag: "07 · KESIAPAN DARURAT & BATASAN KLINIS",
        title: "Batas yang jujur, posisi data kritis yang jelas",
        desc: "Sehat Saku bukan pengganti diagnosis medis, konsultasi dokter, maupun triage darurat. Dalam situasi gawat darurat, hubungi layanan darurat setempat; data kritis seperti golongan darah, alergi berat, dan kontak darurat diposisikan agar mudah dilihat.",
      },
      roadmap: {
        tag: "08 · RENCANA PENGEMBANGAN",
        title: "Dipisahkan tegas dari fitur inti yang sudah aktif",
        note: "Modul berikut berada pada tahap rencana pengembangan lanjutan:",
        items: [
          "Sinkronisasi wearable",
          "Telehealth / konsultasi jarak jauh",
          "Self-screening terpandu",
          "Analitik tren lanjutan",
        ],
      },
      faq: {
        tag: "09 · FAQ & BANTUAN",
        title: "Pertanyaan yang sering diajukan",
        items: [
          {
            q: "Apa saja yang bisa dicatat di Sehat Saku?",
            a: "Anda bisa mencatat riwayat kunjungan, dokumen medis (PDF/JPG/PNG), obat beserta jam pengingat, alergi, kondisi kesehatan, tanda vital, dan informasi darurat.",
          },
          {
            q: "Bagaimana cara menyiapkan ringkasan untuk kunjungan ke dokter atau IGD?",
            a: "Buka bagian Ringkasan Darurat di dashboard untuk menyalin teks atau mengunduh file .TXT yang berisi golongan darah, alergi, obat aktif, kondisi kesehatan, dan kontak darurat.",
          },
          {
            q: "Apakah saya bisa mengubah atau menghapus catatan dan dokumen?",
            a: "Ya. Seluruh catatan kunjungan, obat, alergi, tanda vital, maupun berkas medis dapat diperbarui atau dihapus langsung dari dashboard sesuai kebutuhan.",
          },
        ],
      },
      closing: {
        title: "Siap menyusun riwayat kesehatan pertama Anda?",
        desc: "Buat akun untuk mulai mencatat kunjungan, obat, alergi, dan dokumen medis Anda.",
        ctaPrimary: "Buat Akun",
        ctaSecondary: "Masuk",
      },
    },
  },
  en: {
    hero: {
      eyebrow: "Personal Health Notebook · One Pocket",
      title: "Keep your personal health history in one pocket—no physical binders.",
      lead: "Sehat Saku brings together visit notes, medical files, medications, allergies, vital signs, and emergency summaries so everything stays ready when you visit a clinic.",
      ctaPrimary: "Sign Up",
      ctaSecondary: "Sign In",
      pillars: [
        { k: "No paper binders", v: "Tidy archive across clinics" },
        { k: "Checkup ready", v: "Meds, allergies & schedules organized" },
        { k: "Emergency summary", v: "Download or copy anytime" },
      ],
    },
    specimen: {
      label: "POCKET SUMMARY",
      badge: "Sample",
      tabs: [
        {
          id: "identity",
          tab: "Identity",
          meta: "MR-2026-014 · Blood Type O+",
          title: "Core Profile & Emergency Contact",
          desc: "Blood type, primary facility, and emergency contact numbers stored side by side.",
          cells: [
            { k: "Blood Type", v: "O+", s: "Easy to view" },
            { k: "Emergency", v: "2 contacts", s: "Neatly saved" },
          ],
        },
        {
          id: "records",
          tab: "Records",
          meta: "Visits · Labs · Vaccines",
          title: "Documents & Med List",
          desc: "Visit notes, lab/radiology reports, allergies, and PDF, JPG, or PNG uploads.",
          cells: [
            { k: "Allergies", v: "Logged", s: "Level & reaction" },
            { k: "Medications", v: "Scheduled", s: "Dose & reminder" },
          ],
        },
        {
          id: "summary",
          tab: "Emergency",
          meta: "Ready-to-Use Summary",
          title: "Quick Health Card",
          desc: "Download a .TXT file or copy your health summary for clinic visits or urgent situations.",
          cells: [
            { k: "Format", v: "Text / .TXT", s: "Easy to read" },
            { k: "Vitals", v: "Logged", s: "BP, pulse, temp" },
          ],
        },
      ],
    },
    sections: {
      identity: {
        tag: "01 · IDENTITY & CORE DETAILS",
        title: "A profile ready for intake desks and urgent check-ins",
        desc: "Stores your full name, phone number, blood type, important notes, and emergency contact details for fast reference.",
        items: [
          "Full name & active phone number",
          "Blood type & emergency notes",
          "Emergency contact name & phone",
        ],
      },
      records: {
        tag: "02 · MEDICAL HISTORY & DOCUMENT SUMMARY",
        title: "Visits, diagnostics, and therapy notes in one timeline",
        desc: "Quick access to visit history, lab/radiology reports, medications, allergies, conditions, and uploaded documents in one place.",
        items: [
          "Visit notes, diagnoses & follow-up dates",
          "Lab/radiology results & PDF/JPG/PNG uploads",
          "Medications, allergies & health conditions",
        ],
      },
      vitals: {
        tag: "03 · VITAL SIGNS & SELF-TRACKING",
        title: "Log routine home measurements neatly",
        desc: "Save daily measurements such as blood pressure, heart rate, weight, and body temperature along with dates and short notes.",
        items: [
          { label: "Blood pressure & pulse", val: "Record systolic, diastolic, and heart rate per minute." },
          { label: "Weight & temperature", val: "Keep track of weight and temperature changes over time." },
          { label: "Time-stamped entries", val: "Every entry stores the date and time it was recorded." },
        ],
      },
      summary: {
        tag: "04 · DOWNLOADABLE EMERGENCY SUMMARY",
        title: "Carry essential details in a compact format",
        desc: "Sehat Saku compiles your blood type, emergency contact, allergies, current medications, and health conditions into one summary you can copy or download.",
      },
      steps: {
        tag: "05 · HOW IT WORKS",
        title: "Four steps from sign-up to clinic readiness",
        list: [
          { n: "1", title: "Sign up & sign in", desc: "Create your Sehat Saku account to start logging your health records." },
          { n: "2", title: "Complete profile & upload", desc: "Add core details, emergency contacts, lab reports, and referrals." },
          { n: "3", title: "Manage meds, allergies & vitals", desc: "Update doses, reminder times, allergy reactions, and vital signs." },
          { n: "4", title: "Download your summary", desc: "Show or copy your emergency summary during medical visits." },
        ],
      },
      comms: {
        tag: "06 · FOLLOW-UPS & APPOINTMENTS",
        title: "Keep track of upcoming visits and post-visit notes",
        desc: "Save next follow-up dates, facility names, checkup summaries, and personal notes so nothing is missed on your next visit.",
      },
      emergency: {
        tag: "07 · EMERGENCY READINESS & CLINICAL LIMITS",
        title: "Clear boundaries, visible critical details",
        desc: "Sehat Saku does not replace diagnosis, medical advice, or emergency triage. In emergencies, contact local emergency services; blood type, severe allergies, and emergency contacts sit up front for fast reference.",
      },
      roadmap: {
        tag: "08 · DEVELOPMENT ROADMAP",
        title: "Clearly separated from active core features",
        note: "Planned modules for future releases:",
        items: [
          "Wearable sync",
          "Telehealth visits",
          "Guided self-screening",
          "Advanced trend analytics",
        ],
      },
      faq: {
        tag: "09 · FAQ & SUPPORT",
        title: "Frequently asked questions",
        items: [
          {
            q: "What can I record in Sehat Saku?",
            a: "You can log visit history, medical documents (PDF/JPG/PNG), medications with daily reminders, allergies, health conditions, vital signs, and emergency details.",
          },
          {
            q: "How do I prepare a summary for a clinic visit or ER?",
            a: "Open the Emergency Summary section in the dashboard to copy the text or download a .TXT file containing your blood type, allergies, active medications, conditions, and emergency contacts.",
          },
          {
            q: "Can I edit or delete my records and documents?",
            a: "Yes. All visit notes, medications, allergies, vital signs, and medical files can be updated or removed directly from the dashboard anytime.",
          },
        ],
      },
      closing: {
        title: "Ready to organize your first health record?",
        desc: "Create an account to start logging visits, medications, allergies, and medical documents.",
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

      {/* 4. TANDA VITAL & PEMANTAUAN + 5. RINGKASAN DARURAT */}
      <RevealOnScroll as="section" className="lp-split-band">
        <div className="panel">
          <span className="lp-section-tag">{t.sections.vitals.tag}</span>
          <h2 className="title-lg">{t.sections.vitals.title}</h2>
          <p className="muted" style={{ marginBottom: "14px" }}>{t.sections.vitals.desc}</p>
          <dl className="lp-arch-list" style={{ gridTemplateColumns: "1fr" }}>
            {t.sections.vitals.items.map((row) => (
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
          <span className="lp-section-tag">{t.sections.summary.tag}</span>
          <h2 className="title-lg">{t.sections.summary.title}</h2>
          <p className="muted" style={{ marginBottom: 0 }}>{t.sections.summary.desc}</p>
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

      {/* 7. JADWAL KONTROL & TINDAK LANJUT + 8. KESIAPAN DARURAT & BATASAN */}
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

      {/* 9. RENCANA PENGEMBANGAN */}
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