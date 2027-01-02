import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request) {
  try {
    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Konfigurasi server belum siap." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Masukkan alamat email akun Anda." },
        { status: 400 }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Sesuaikan dengan tabel profil/pengguna kamu jika ada (mis. `profiles`),
    // atau cek Auth Users via RPC / listUsers. Contoh cek tabel `profiles` dulu:
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    if (!profileError && profile) {
      return NextResponse.json({ exists: true });
    }

    // Fallback cek Auth Users (paginate seperlunya untuk proyek kecil-menengah)
    let page = 1;
    const perPage = 200;
    let found = false;

    while (true) {
      const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage });
      if (error) {
        return NextResponse.json(
          { error: "Gagal memverifikasi status email." },
          { status: 500 }
        );
      }

      const users = data?.users || [];
      if (users.some((u) => (u.email || "").toLowerCase() === email)) {
        found = true;
        break;
      }

      if (users.length < perPage) break;
      page += 1;
    }

    return NextResponse.json({ exists: found });
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memeriksa email." },
      { status: 500 }
    );
  }
}