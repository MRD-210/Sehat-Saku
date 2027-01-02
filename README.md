# Sehat Saku

Aplikasi web catatan kesehatan pribadi. Dibuat dengan Next.js, React, dan Supabase.

## Instalasi
1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan anon key Supabase.
3. Di SQL Editor Supabase, jalankan berurutan:
   `SehatSakuDatabase.sql`, `UserDataSync.sql`, `EmailSync.sql` (folder `supabase/`).
4. Deploy fungsi hapus akun: `supabase functions deploy delete-own-user`
5. `npm run dev`, lalu buka http://localhost:3000

## Keamanan
- Row Level Security: pengguna hanya bisa mengakses datanya sendiri.
- Dokumen medis disimpan di bucket privat dan dibuka lewat signed URL.
- Jangan commit file `.env`.
