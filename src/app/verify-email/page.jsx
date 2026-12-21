import Link from "next/link";

export default async function VerifyEmailPage({ searchParams }) {
  const resolved = await searchParams;
  const email = resolved?.email || "email Anda";

  return (
    <div className="auth-wrap">
      <div className="panel">
        <div className="alert alert-info">Akun berhasil dibuat</div>
        <h1 className="title-lg">Cek email Anda</h1>
        <p className="muted" style={{ marginBottom: "20px" }}>
          Jika verifikasi email aktif pada proyek Anda, tautan konfirmasi telah dikirim ke{" "}
          <strong>{email}</strong>. Buka tautan tersebut lalu lanjut masuk.
        </p>
        <Link href="/login" className="btn btn-primary" style={{ width: "100%" }}>
          Lanjut ke Halaman Masuk
        </Link>
      </div>
    </div>
  );
}