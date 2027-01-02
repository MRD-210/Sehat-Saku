// Header keamanan dasar untuk semua halaman.
const securityHeaders = [
  // Mencegah aplikasi dimuat di dalam iframe situs lain (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Browser tidak boleh menebak tipe berkas.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Batasi informasi URL yang dikirim ke situs lain.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
