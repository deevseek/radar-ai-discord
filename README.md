# Radar AI Gratis ke Discord

Bot otomatis untuk memantau katalog model gratis OpenRouter dan mengirim model baru ke Discord melalui webhook.

## Fitur

- Pemeriksaan otomatis setiap 6 jam melalui GitHub Actions.
- Dapat dijalankan manual melalui menu **Actions**.
- Node.js 20, tanpa dependensi eksternal.
- Hanya mendeteksi model dengan harga prompt dan completion bernilai 0.
- Mengirim maksimal 10 model per pesan Discord.
- Menyimpan riwayat model di `.seen-free-models.json` dan melakukan commit otomatis agar riwayat bertahan antar-run.

## Pengaturan Discord

1. Buat webhook baru di pengaturan integrasi channel Discord.
2. Buka repository **Settings → Secrets and variables → Actions**.
3. Pilih **New repository secret**.
4. Isi nama secret: `DISCORD_WEBHOOK_URL`.
5. Isi nilainya dengan URL webhook Discord yang baru dibuat.

Jangan menaruh URL webhook di file kode, README, atau commit Git.

## Menjalankan

Buka tab **Actions**, pilih **Radar AI Gratis ke Discord**, lalu klik **Run workflow**.

Workflow juga berjalan otomatis setiap enam jam pada menit ke-0 (UTC).

## Catatan

- GitHub Actions memerlukan izin tulis `contents: write` untuk menyimpan riwayat model.
- Model yang baru ditemukan dikirim bertahap, maksimal 10 model per embed.
- Jika webhook gagal, proses dihentikan dan riwayat model tidak diperbarui untuk batch yang gagal.
- Katalog sumber: https://openrouter.ai/api/v1/models
