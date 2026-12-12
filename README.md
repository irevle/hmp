# SIMOBILE: Aplikasi Kasir Mobile

Aplikasi kasir (point of sale) berbasis Ionic + Angular untuk UAS Praktikum Pemrograman Mobile. Aplikasi mengambil data dari REST API (`json-server`), menyimpan keranjang dan preferensi di Local Storage, menyimpan cache produk di IndexedDB agar tetap bisa dibuka saat offline, dan dipasang sebagai PWA dengan splash screen serta halaman fallback offline.

Skenario demo presentasi ada di `ALUR-DEMO.md` (di luar folder proyek).

## 1. Pemenuhan Ketentuan UAS

| # | Ketentuan | Implementasi | Lokasi utama |
|---|---|---|---|
| 1 | REST API | `json-server` pada `http://localhost:3000`, diakses lewat `ApiService` | `src/app/services/api.service.ts`, `db.seed.json` |
| 2 | Nested JSON | Objek transaksi memuat `pelanggan{}` dan `items[]` | `transaksi.model.ts`, `transaksi.service.ts` |
| 3 | CRUD lewat API | Tambah, lihat, edit, hapus produk; buat transaksi | `pages/produk/`, `pages/tambah-produk/`, `pages/edit-produk/`, `pages/detail-produk/` |
| 4 | Local Storage | Keranjang, tema gelap, data pelanggan terakhir | `keranjang.service.ts`, `preference.service.ts`, `keranjang.page.ts` |
| 5 | Capacitor Camera | Ambil foto produk atau pilih dari galeri (`DataUrl`, 800px, kualitas 70) | `pages/produk/form-produk.service.ts` |
| 6 | IndexedDB (offline) | Cache produk via Dexie, fallback saat offline, sinkronisasi otomatis | `offline-cache.service.ts`, `sync.service.ts`, `produk.page.ts` |
| 7 | PWA, splash, offline fallback | `manifest.webmanifest`, service worker Angular, splash di `index.html`, `offline.html` | `ngsw-config.json`, `src/index.html`, `src/offline.html` |
| 8 | Peta Leaflet minimal 2 cabang | 3 cabang Bandung dengan marker dan popup | `pages/cabang/cabang.page.ts` |

Setiap panggilan API juga punya indikator loading (state `memuat` dan `ion-spinner` di tiap halaman) serta pesan error yang jelas. `error.interceptor.ts` memunculkan toast, sedangkan halaman menampilkan state gagal dengan tombol **Coba Lagi**.

## 2. Prasyarat

- Node.js 20 atau lebih baru dan npm
- Ionic CLI (opsional, hanya untuk `ionic serve`)
- Browser modern (Chrome, Edge, atau Firefox). Service worker hanya berjalan di `localhost` atau HTTPS.

```sh
node -v
npm -v
```

## 3. Menjalankan Aplikasi

### 3.1 Mode development

Butuh dua terminal.

Terminal 1, backend REST API:

```sh
cd uas
npm install        # sekali saja
npm run api        # json-server di http://localhost:3000
```

Terminal 2, aplikasi Ionic:

```sh
cd uas
ionic serve        # otomatis http://localhost:8100
```

Jika Ionic CLI tidak terpasang, gunakan `npm start` lalu buka `http://localhost:4200`.

`ionic serve` tidak mengaktifkan service worker. Untuk menguji PWA dan fitur offline, pakai langkah 3.2.

### 3.2 Mode PWA production (untuk demo service worker)

```sh
cd uas
npm run build
npx http-server www -p 8080 -c-1
```

Buka `http://localhost:8080`. Backend tetap dijalankan terpisah dengan `npm run api`.

Jika tidak ingin mengunduh paket lewat `npx`, gunakan server statis apa pun, misalnya:

```sh
python3 -m http.server 8080 --directory www
```

Service worker hanya didaftarkan saat aplikasi berjalan sebagai build production (`!isDevMode()`). Build ini yang dipakai untuk mendemokan PWA, splash, dan halaman offline.

## 4. Backend REST API

### 4.1 Endpoint

Basis URL: `http://localhost:3000`

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/produk` | Daftar semua produk |
| `GET` | `/produk/:id` | Detail satu produk |
| `POST` | `/produk` | Tambah produk (id dibuat otomatis) |
| `PUT` | `/produk/:id` | Ubah seluruh data produk |
| `DELETE` | `/produk/:id` | Hapus produk |
| `GET` | `/transaksi` | Riwayat semua transaksi (nested) |
| `GET` | `/transaksi/:id` | Detail transaksi (nested) |
| `POST` | `/transaksi` | Simpan transaksi baru |
| `GET` | `/cabang` | Daftar cabang untuk peta Leaflet |

Query bawaan json-server juga bisa dipakai, misalnya:

```sh
curl "http://localhost:3000/produk?kategori=Makanan"
curl "http://localhost:3000/produk?_sort=hargaJual&_order=desc"
```

### 4.2 Contoh nested JSON

`GET http://localhost:3000/transaksi/1`:

```json
{
  "id": 1,
  "tanggal": "2026-11-18T09:15:00.000Z",
  "total": 149000,
  "pelanggan": {
    "nama": "Bu Marni",
    "telepon": "081234567890",
    "alamat": "Jl. Braga No. 12, Kota Bandung"
  },
  "items": [
    {
      "produkId": 1,
      "nama": "Beras Premium",
      "hargaJual": 65000,
      "jumlah": 2,
      "subtotal": 130000
    },
    {
      "produkId": 2,
      "nama": "Minyak Goreng",
      "hargaJual": 19000,
      "jumlah": 1,
      "subtotal": 19000
    }
  ]
}
```

### 4.3 Contoh request dengan curl

```sh
# tambah produk
curl -X POST http://localhost:3000/produk \
  -H "Content-Type: application/json" \
  -d '{"nama":"Teh Kotak","kategori":"Minuman","stok":10,"hargaBeli":4000,"hargaJual":5000,"gambar":""}'

# ubah produk
curl -X PUT http://localhost:3000/produk/11 \
  -H "Content-Type: application/json" \
  -d '{"id":11,"nama":"Teh Kotak Besar","kategori":"Minuman","stok":8,"hargaBeli":4000,"hargaJual":5500,"gambar":""}'

# hapus produk
curl -X DELETE http://localhost:3000/produk/11

# simpan transaksi dengan pelanggan dan items (nested JSON)
curl -X POST http://localhost:3000/transaksi \
  -H "Content-Type: application/json" \
  -d '{"tanggal":"2026-12-10T10:00:00.000Z","total":65000,"pelanggan":{"nama":"Budi","telepon":"081234567890"},"items":[{"produkId":1,"nama":"Beras Premium","hargaJual":65000,"jumlah":1,"subtotal":65000}]}'
```

### 4.4 Reset data demo

`json-server` menulis perubahan langsung ke `db.json`. Untuk mengembalikan data ke kondisi awal (10 produk, 3 transaksi, 3 cabang):

```sh
npm run api:reset
```

Hentikan `npm run api` dengan `Ctrl+C`, jalankan reset, lalu nyalakan lagi.

## 5. Kredensial

Aplikasi tidak memakai halaman login maupun akun demo. Semua fitur langsung dapat diakses dari tab bawah dan menu samping (ikon ☰):

- Tab bawah: **Dashboard**, **Produk**, **Keranjang**, **Profil**
- Menu samping: Riwayat Transaksi, Cabang, Pengaturan, Tentang, Logout

Menu **Logout** hanya menampilkan dialog konfirmasi.

## 6. Fitur per Halaman

**Dashboard**: jumlah produk, total penjualan hari ini, produk terlaris, dan animasi masuk.

**Produk**: daftar dari API, pencarian real-time, tombol tambah, dan navigasi ke detail. Saat offline, halaman menampilkan cache IndexedDB terakhir beserta banner kuning "Data terakhir, belum tersinkron". Jika cache kosong, muncul pesan dengan tombol **Coba Lagi** dan **Buka Halaman Offline**.

**Detail Produk**: nama, kategori, stok, harga beli, harga jual, gambar, tombol **Tambah ke Keranjang**, edit, dan hapus dengan konfirmasi.

**Tambah/Edit Produk**: form reaktif dengan validasi, ambil foto lewat Capacitor Camera atau pilih dari galeri, dan fallback ke gambar default. Data dikirim ke API dengan `POST` atau `PUT`.

**Keranjang**: daftar item, ubah jumlah, hapus item, total otomatis, form **Data Pelanggan** (nama, telepon, dan alamat wajib diisi, format telepon divalidasi), lalu **Konfirmasi Transaksi**. Keranjang bertahan di Local Storage (`simobile-keranjang`), dan data pelanggan terakhir diingat (`simobile-pelanggan`).

**Detail Transaksi**: ringkasan transaksi, kartu **Data Pelanggan** dari nested JSON, daftar item yang dibeli, dan total.

**Riwayat Transaksi**: seluruh transaksi dari API, diurutkan dari yang terbaru, dan bisa dibuka ke detail.

**Cabang**: peta Leaflet dengan 3 marker cabang Bandung (Cabang Pusat, Utara, Selatan). Klik marker untuk melihat nama, alamat, dan jam operasional.

**Pengaturan**: mode gelap yang tersimpan di Local Storage (`simobile-dark`).

**Profil dan Tentang**: informasi aplikasi dan tim pengembang.

## 7. Alur Offline (IndexedDB dan Service Worker)

1. Online: halaman Produk memuat `GET /produk`, menampilkan daftar, lalu menyimpannya ke IndexedDB (`simobile-db`, tabel `produk`) melalui Dexie.
2. Offline atau request gagal: halaman Produk membaca cache Dexie, menampilkan daftar terakhir, dan menampilkan banner "Data terakhir, belum tersinkron".
3. Kembali online: event `online` ditangkap `SyncService`, data produk diambil ulang, cache diperbarui, dan halaman Produk langsung di-refresh tanpa request ganda.
4. Reload penuh saat offline: service worker menyajikan app shell (`index.html`, CSS, dan JS dari `ngsw-config.json`), sehingga aplikasi tetap terbuka. Halaman `offline.html` juga tersedia sebagai fallback statis.

Cache hanya berlaku untuk produk. Transaksi dan cabang tetap memerlukan server, dan checkout saat offline akan gagal dengan aman: tombol kembali aktif, isi keranjang tidak hilang, dan muncul toast error.

Untuk mengulang demo "cache kosong": buka DevTools, masuk ke **Application** lalu **IndexedDB**, hapus database `simobile-db`, aktifkan mode offline, kemudian buka tab Produk. Aplikasi akan menampilkan pesan bahwa belum ada data tersimpan beserta tombol **Coba Lagi** dan **Buka Halaman Offline**.

## 8. Struktur Proyek

```
src/
├── app/
│   ├── components/      # custom header, offline banner, empty state, product card
│   ├── interceptors/    # loading.interceptor, error.interceptor
│   ├── models/          # Produk, KeranjangItem, Transaksi, TransaksiItem, Pelanggan, Cabang
│   ├── pages/           # dashboard, produk, detail-produk, tambah/edit-produk,
│   │                    # keranjang, riwayat-transaksi, detail-transaksi,
│   │                    # cabang, profil, pengaturan, tentang, tabs
│   └── services/        # api, produk, transaksi, keranjang, offline-cache,
│                        # sync, loading, preference
├── assets/              # gambar produk, ikon PWA, splash, marker Leaflet
├── environments/        # apiUrl: http://localhost:3000
├── index.html           # splash screen dan registrasi manifest
├── offline.html         # halaman fallback offline
├── manifest.webmanifest # konfigurasi PWA
└── ngsw-config.json     # aturan cache service worker

db.seed.json             # data awal (sumber `npm run api:reset`)
db.json                  # database aktif json-server
```

## 9. Troubleshooting

| Gejala | Penyebab dan solusi |
|---|---|
| Halaman kosong setelah mengubah kode | Cache bundle lama. Hard refresh dengan `Ctrl+Shift+R`. |
| Data tidak muncul, toast "Tidak dapat terhubung ke server" | `npm run api` belum jalan atau port 3000 dipakai proses lain. Hentikan proses lama, lalu jalankan ulang. |
| Service worker tidak aktif | Aplikasi dijalankan lewat `ionic serve` (mode development). Pakai `npm run build` lalu `http-server www`. |
| Perubahan kode tidak terlihat setelah build ulang | Service worker menyajikan versi lama. Hard refresh, atau buka DevTools, **Application**, **Service Workers**, klik **Unregister**, lalu reload. |
| Kamera tidak terbuka di browser | Izin kamera ditolak atau halaman bukan `localhost`/HTTPS. Gunakan tombol **Pilih dari Galeri** sebagai alternatif. |
| Port 3000, 8100, atau 8080 sudah dipakai | Hentikan proses sebelumnya (`lsof -i :3000`) atau jalankan dengan port lain. |

## 10. Catatan Implementasi

- Struktur NgModule dengan lazy-loaded page module, bukan standalone component.
- Semua impor Ionic dari `@ionic/angular/lazy`.
- Aplikasi berjalan zoneless, sehingga pembaruan data async dikirim lewat `BehaviorSubject` dan `AsyncPipe`. Tidak menggunakan `ChangeDetectorRef`.
- Refresh data memakai `ionViewDidEnter()`, unsubscribe di `ionViewWillLeave()`.
- Dependency injection lewat constructor, form memakai `FormBuilder` dan `Validators`, template memakai `*ngIf` dan `*ngFor`.
- Leaflet diizinkan sebagai CommonJS dependency melalui `allowedCommonJsDependencies` di `angular.json`.

## 11. Batasan

- Target demo saat ini adalah PWA di browser. Folder `android/` belum dibuat, jadi belum ada build APK native.
- Cache offline hanya untuk data produk. Transaksi dan cabang tetap memerlukan server.
- `npm run lint` dan `npm test` belum sepenuhnya hijau. Keduanya tidak memengaruhi build maupun demo.
