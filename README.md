# JanjiKencan 💌

Aplikasi web interaktif untuk merencanakan kencan dan mengirim undangan digital lengkap dengan **Live Date Pass**, tombol tolak yang kabur (*playful runaway button*), konfirmasi RSVP + efek confetti, dan tombol simpan ke Google Calendar & WhatsApp.

Dibuat untuk workshop **Vibe Coding To Live** (SKALO x Latindo.AI — Informatika UMM).

## Fitur Utama
- **Perencana Kencan (Date Planner):** Pilih nama, tanggal & jam kencan, tempat makan, aktivitas setelah makan, dress code, dan catatan manis.
- **Live Preview Tiket Kencan:** Tampilan *Date Pass* langsung berubah *real-time* saat mengisi form.
- **Link Undangan Unik untuk Doi (`/invite/:id`):** Dilengkapi fallback payload URL sehingga tetap aman dibuka kapan saja.
- **Mode Interaktif Doi:** Tombol *"Nggak dulu deh"* yang kabur saat didekati, tombol *"Mau Banget!"* dengan efek confetti, countdown hari-H, integrasi Google Calendar, dan share WhatsApp.
- **Daftar Janji (Dashboard):** Pantau status undangan (`Menunggu` / `Diterima 💕`) beserta balasan dari doi.
- **Cloud & Security Ready:** Dilengkapi `Dockerfile` non-root, endpoint `/health`, *security headers*, rate limiting dasar, dan proteksi anti-XSS.

## Menjalankan Secara Lokal
```bash
npm install
npm start
```
Buka `http://localhost:3000` di browser.

## Deploy ke SKALO Cloud
1. Push repository ini ke GitHub.
2. Di dashboard SKALO (`app.skalo.id`), klik **+ Deploy app**.
3. Hubungkan ke repository GitHub ini.
4. SKALO akan otomatis build dari `Dockerfile` (port `3000`), mengatur trafik HTTPS, dan memberikan URL publik.
