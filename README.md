# Aspirasi GDS — Vercel + Google Sheets

Struktur:
- `index.html` — website satu textarea.
- `api/submit.js` — Vercel serverless function sebagai perantara.
- `apps-script/Code.gs` — endpoint Google Apps Script yang menyimpan ke Google Sheets.

## 1. Siapkan Google Apps Script

1. Buka `https://script.google.com/` secara langsung dari address bar browser.
2. Buat project baru.
3. Ganti isi `Code.gs` dengan isi file `apps-script/Code.gs`.
4. Di Apps Script buka **Project Settings** → **Script Properties** → **Add script property**.
   - Property: `API_SECRET`
   - Value: buat token acak panjang (minimal 32 karakter), simpan baik-baik.
5. Klik **Deploy** → **New deployment** → pilih **Web app**.
6. Pilih **Execute as: Me** dan **Who has access: Anyone**.
7. Deploy, izinkan akses, lalu salin URL Web App yang berakhiran `/exec`.

Spreadsheet akan memakai ID yang sudah diisi di `Code.gs`. Akun Google yang melakukan deployment harus punya akses edit ke spreadsheet tersebut.

## 2. Siapkan project Vercel

Upload/push isi folder ini ke repository GitHub yang terhubung ke Vercel. Pastikan `index.html` ada di root dan folder `api` juga di root.

Di Vercel buka **Project → Settings → Environment Variables**, tambahkan:

- `APPS_SCRIPT_URL` = URL Web App Apps Script yang berakhiran `/exec`
- `API_SECRET` = nilai token yang SAMA dengan Script Property `API_SECRET`

Pilih environment Production (tambahkan Preview juga bila ingin mengetes preview). Save.

## 3. Deploy ulang Vercel

Buka **Deployments** lalu lakukan Redeploy pada deployment terbaru (atau push commit baru). Environment Variables baru berlaku setelah deployment baru.

Buka domain Vercel. Kirim percobaan aspirasi, lalu cek tab `Aspirasi` pada spreadsheet.

## Catatan penting

- Jangan menaruh `API_SECRET` di `index.html` atau JavaScript frontend. Simpan hanya di Vercel Environment Variables dan Apps Script Script Properties.
- Jika mengubah Script Properties, pastikan nilainya sama persis dengan Environment Variable di Vercel.
- Jika mengubah kode Apps Script, lakukan **Deploy → Manage deployments → Edit → New version → Deploy**.
- Akses Web App harus `Anyone` agar server Vercel dapat memanggil endpoint Apps Script. Token rahasia tetap memeriksa permintaan dari server Vercel.
- Jangan membagikan token rahasia atau screenshot yang memperlihatkan nilainya.
