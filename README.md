# GoSpotify

Aplikasi web untuk mencari lagu di katalog Spotify, melihat detail lagu dan pratinjau audio, mengelola playlist, serta menampilkan profil akun Spotify menggunakan **Spotify Web API** dengan **Authorization Code + PKCE**.

## Fitur Utama

- **Autentikasi Spotify PKCE (`S256`)**: Login aman langsung di browser tanpa menyimpan Client Secret di frontend, lengkap dengan auto-refresh token.
- **Discover & Search**: Menampilkan *Your Top Tracks* (`Last 4 weeks`, `6 months`, `All time`) dan pencarian lagu/artis dengan mode pilih banyak lagu (*batch add to playlist*).
- **My Playlists & Create Playlist**: Menampilkan daftar playlist, filter nama playlist, detail isi lagu, dan pembuatan playlist baru (Public atau Private).
- **Track Detail**: Menampilkan sampul album, artis, durasi, tanggal rilis, tombol buka di Spotify, tambah ke playlist, serta pemutar pratinjau 30 detik jika tersedia dari Spotify.
- **My Profile**: Menampilkan foto profil, nama tampilan, User ID, paket langganan, negara, jumlah pengikut, serta tombol logout / ganti akun.
- **Tema & Responsif**: Mendukung tema **Dark Studio** dan **Light Paper** (`DESIGN.md`), serta tata letak responsif untuk desktop, tablet, dan mobile.

## Teknologi

- React 17, TypeScript, Create React App (`react-scripts` 4.0.3)
- Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) & React Router v5
- Axios
- CSS Custom Properties (`src/components/styles/theme.css`)
- Jest, React Testing Library, ESLint

---

## Panduan Setup Setelah Clone dari GitHub

### 1. Clone Repository & Install Dependensi

```bash
git clone https://github.com/AhmadDev02/GoSpotify.git
cd GoSpotify
npm install
```

### 2. Konfigurasi di Spotify Developer Dashboard

1. Buka [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) dan login.
2. Buat aplikasi baru (atau buka aplikasi yang sudah ada), lalu pastikan **Web API** dicentang.
3. Masuk ke **Settings** aplikasi, lalu tambahkan **Redirect URIs** berikut (klik **Add** lalu **Save**):
   - Lokal: `http://127.0.0.1:3000/callback`
   - Produksi (sesuaikan domain Vercel Anda): `https://go-spotify.vercel.app/callback`
4. Salin **Client ID** aplikasi Anda. *(Client Secret tidak dibutuhkan di frontend karena aplikasi memakai PKCE.)*

> **Penting (Kebijakan Spotify Web API tier Personal / Development Mode):**
> - Akun pemilik aplikasi di Spotify Developer Dashboard wajib memiliki **Spotify Premium aktif** agar endpoint seperti `/v1/me`, `/v1/me/playlists`, dan `/v1/me/top/tracks` tidak diblokir dengan error `403`.
> - Jika ingin login memakai akun Spotify lain saat masih Development Mode, daftarkan email akun tersebut di tab **User Management** pada app Spotify Anda.

### 3. Buat File `.env` Lokal

Salin template `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Isi `.env` dengan Client ID Anda:

```env
REACT_APP_SPOTIFY_CLIENT_ID=client_id_dari_spotify_dashboard
REACT_APP_ROOT_URL=http://127.0.0.1:3000
REACT_APP_REDIRECT_URL=http://127.0.0.1:3000/callback
```

> File `.env` sudah masuk ke `.gitignore` sehingga tidak akan ikut ter-upload ke GitHub. Jangan pernah menghapus `.env` dari `.gitignore`.

### 4. Jalankan Aplikasi di Lokal

Jika Anda menggunakan Node.js versi 17 ke atas (misalnya Node 18, 20, 22, atau 25), sertakan `NODE_OPTIONS=--openssl-legacy-provider` karena proyek menggunakan `react-scripts` v4:

```bash
HOST=127.0.0.1 PORT=3000 NODE_OPTIONS=--openssl-legacy-provider npm start
```

Lalu buka di browser:

```text
http://127.0.0.1:3000
```

*(Pastikan mengakses lewat `127.0.0.1:3000` sesuai `REACT_APP_REDIRECT_URL` di `.env` agar sesi PKCE cocok saat kembali dari Spotify.)*

---

## Perintah Pengujian, Lint, dan Build

- **ESLint:**
  ```bash
  npx eslint --ext .js,.jsx,.ts,.tsx src
  ```
- **Unit & Integration Test (Jest):**
  ```bash
  CI=true NODE_OPTIONS=--openssl-legacy-provider npm test -- --watchAll=false
  ```
- **Build Produksi:**
  ```bash
  NODE_OPTIONS=--openssl-legacy-provider npm run build
  ```

---

## Panduan Deploy ke Vercel

Proyek ini sudah menyertakan [vercel.json](vercel.json) untuk routing SPA (agar `/callback`, `/login`, `/playlists`, dan `/profile` tidak error `404`) serta build command yang kompatibel dengan Node versi baru di Vercel.

1. Hubungkan repository GitHub ke project di [Vercel](https://vercel.com/).
2. Masuk ke **Project Settings -> Environment Variables**, lalu tambahkan 3 variabel berikut (centang **Production**, dan **Preview** jika perlu):
   - `REACT_APP_SPOTIFY_CLIENT_ID` = `<client_id_spotify_anda>`
   - `REACT_APP_ROOT_URL` = `https://go-spotify.vercel.app`
   - `REACT_APP_REDIRECT_URL` = `https://go-spotify.vercel.app/callback`
   *(Sesuaikan domain jika Anda memakai domain Vercel lain, tanpa tanda `/` di akhir `REACT_APP_ROOT_URL`.)*
3. Pastikan URL callback Vercel (`https://go-spotify.vercel.app/callback`) sudah terdaftar di **Redirect URIs** Spotify Developer Dashboard.
4. Push perubahan ke GitHub, atau klik **Redeploy** pada deployment terbaru di Vercel agar Environment Variables ikut masuk ke hasil build.

---

## Troubleshooting Cepat

| Masalah | Penyebab | Solusi |
|---|---|---|
| `403 Forbidden` pada `/v1/me` atau `/v1/me/playlists` | Akun pemilik app Spotify belum Premium atau akun yang login belum masuk daftar **User Management** | Pastikan pemilik app di Spotify Developer Dashboard memiliki **Spotify Premium aktif** dan tambahkan email user penguji di **User Management**, lalu klik **Switch Spotify account** |
| `ERR_OSSL_EVP_UNSUPPORTED` saat `npm start` atau `npm run build` | Node.js versi 17+ menjalankan `react-scripts` v4 | Jalankan perintah dengan `NODE_OPTIONS=--openssl-legacy-provider` |
| `404 Not Found` saat kembali ke `/callback` di Vercel | Routing SPA belum diarahkan ke `index.html` | Pastikan file `vercel.json` ada di root repository |
| Gagal setelah login balik ke `/callback` | Domain/host di browser (`localhost` vs `127.0.0.1`) berbeda dengan `REACT_APP_REDIRECT_URL` | Buka aplikasi dengan host yang sama persis dengan `REACT_APP_REDIRECT_URL` |
