# JanjiKencan v2.0 💌

Platform web interaktif untuk merencanakan kencan dan mengirim undangan digital lengkap dengan **Live Date Pass**, **Guest Mode + Auto-Claim**, **Dashboard Pribadi dilindungi RLS**, **Dynamic WhatsApp Open Graph Preview**, tombol tolak kabur (*playful runaway button*), konfirmasi RSVP + efek confetti, serta integrasi Google Calendar & WhatsApp.

## Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Database & Auth:** Supabase (PostgreSQL + Supabase Auth + `@supabase/ssr` + Row Level Security)
- **Deployment:** Docker (`output: 'standalone'`) siap untuk **SKALO Cloud** maupun **Vercel**

## Fitur Fase 1
- **Landing Page (`/`):** Hero dengan live floating *Date Pass*, panduan 3 langkah, showcase fitur, dan CTA interaktif.
- **Autentikasi (`/login`, `/register`, `/auth/callback`):** Login & Register dengan Email/Password + dukungan tombol *Login with Google* (Supabase OAuth).
- **Guest Mode + Auto-Claim (`/create`):** Pengunjung baru bisa langsung membuat undangan tanpa login; begitu daftar/masuk, undangan tamu otomatis diklaim ke akun mereka menggunakan token SHA-256.
- **Dashboard Pribadi (`/dashboard`):** Statistik undangan, filter status (`Semua`, `Menunggu`, `Diterima`), edit undangan pending, salin link, kirim WA, dan hapus — hanya pemilik yang dapat mengakses berkat PostgreSQL RLS.
- **Mode Doi (`/invite/[id]`):** Publik tanpa login, dilengkapi *Dynamic Open Graph metadata* untuk preview personal di WhatsApp, tombol tolak kabur, confetti, countdown hari-H, Google Calendar, dan share balasan WA.

## Menjalankan Secara Lokal
1. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
2. Install dependencies & jalankan dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Buka `http://localhost:3000`.

## Deploy ke SKALO Cloud (atau Vercel)
### SKALO Cloud (via Dockerfile)
1. Push repository ini ke GitHub.
2. Di dashboard SKALO (`app.skalo.id`), tambahkan environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (URL aplikasi SKALO kamu)
3. Deploy dari `Dockerfile` (port `3000`, healthcheck `/api/health`).

### Migrasi ke Vercel
Cukup import repository GitHub yang sama ke Vercel dan pasang 3 environment variables di atas — tidak perlu ubah kode apa pun.
