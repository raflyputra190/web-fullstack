# My Bookshelf - Fullstack React & NestJS

Aplikasi manajemen daftar bacaan buku berbasis **React** (frontend) dan **NestJS** (backend) dengan penyimpanan database **PostgreSQL** menggunakan **Prisma ORM**.

## Tugas 10 - Integrasi PostgreSQL & Prisma ORM

Pada tahap ini, backend NestJS (`backend-bookshelf`) telah dimigrasi dari penyimpanan *in-memory array* menjadi database relasional **PostgreSQL** menggunakan **Prisma ORM**.

### Fitur & Perubahan Utama
- **Database PostgreSQL (`bookshelf_db`)**: Menyimpan data buku secara permanen sehingga data tidak hilang saat server di-*restart*.
- **Prisma Schema & Migration**: Model `Buku` (`id`, `judul`, `penulis`, `sudahDibaca`) dikelola melalui `prisma/schema.prisma` dan dimigrasi via `npx prisma migrate dev`.
- **PrismaService**: Menggantikan *array* lokal di `BukuService` dengan operasi Prisma (`create`, `findMany`, `findUnique`, `update`, `delete`) tanpa mengubah kontrak *controller*.
- **Frontend CRUD Lengkap**: Menambahkan tombol **Hapus** pada komponen `CardBuku` yang terhubung ke endpoint `DELETE /buku/:id`.
- **Endpoint Statistik (Nilai Tambah)**: Menambahkan `GET /buku/stats` menggunakan `prisma.buku.count()` untuk menampilkan total buku, jumlah sudah dibaca, dan belum dibaca.

### Cara Menjalankan
1. Masuk ke folder `backend-bookshelf`, atur `DATABASE_URL` di `.env`, lalu jalankan:
   ```bash
   npx prisma migrate dev
   npm run start:dev
   ```
2. Masuk ke folder `my-bookshelf-react`, lalu jalankan frontend:
   ```bash
   npm run dev
   ```
   <img width="906" height="490" alt="Screenshot 2026-11-22 210728" src="https://github.com/user-attachments/assets/11cdbcc4-b963-49c5-b36f-9dd03ca30e0c" />
   <img width="575" height="182" alt="Screenshot 2026-11-22 211124" src="https://github.com/user-attachments/assets/f4371528-c082-4f26-a114-2305343a5f7e" />
   <img width="949" height="514" alt="Screenshot 2026-11-22 211327" src="https://github.com/user-attachments/assets/6709aec9-9eda-48d4-8dfa-da2559531953" />
   <img width="598" height="239" alt="Screenshot 2026-11-22 211157" src="https://github.com/user-attachments/assets/e1f569cb-bf1e-48a7-9369-83f697de27bc" />
   <img width="644" height="287" alt="Screenshot 2026-11-22 211812" src="https://github.com/user-attachments/assets/f3938885-f176-43f0-899b-32f90b21e525" />


---

## Tugas 11: Implementasi JWT Authentication & Keamanan Dasar (*My Bookshelf*)

### Ringkasan Fitur & Tech Stack
* **Backend:** NestJS, PostgreSQL, Prisma ORM, `bcrypt`, `@nestjs/jwt`, `passport-jwt`, `helmet`, `@nestjs/throttler`
* **Frontend:** React (`AuthForm.jsx`, `App.jsx` dengan penyimpanan token di `localStorage`)

### 1. Implementasi JWT Authentication
* **Password Hashing (`auth.service.ts`):** Saat registrasi, password di-hash menggunakan `bcrypt.hash()` (*salt rounds* 10) sebelum disimpan ke PostgreSQL. Saat login, verifikasi dilakukan menggunakan `bcrypt.compare()`.
* **Penerbitan & Validasi Token:** Login yang berhasil mengembalikan `accessToken` melalui `JwtService.signAsync()`. Endpoint privat pada `buku.controller.ts` dilindungi oleh `@UseGuards(JwtAuthGuard)` dan `jwt.strategy.ts` yang memvalidasi header `Authorization: Bearer <token>`. Akses tanpa token valid otomatis ditolak dengan status `401 Unauthorized`.
* **Integrasi Frontend:** `AuthForm.jsx` menangani proses register/login, sementara `App.jsx` menyimpan token di `localStorage` dan mengirimkannya pada header `Authorization` di setiap request ke `/buku`.

### 2. Implementasi Keamanan Dasar & Mitigasi Ancaman
* **HTTP Security Headers (`helmet`):** Dipasang di `src/main.ts` untuk menambahkan header keamanan otomatis seperti `Content-Security-Policy`, `X-Content-Type-Options`, dan `X-Frame-Options`.
* **Rate Limiting (`@nestjs/throttler`):** Diterapkan secara global di `src/app.module.ts` dan diperketat khusus pada endpoint login (`src/auth/auth.controller.ts`) maksimal **3 percobaan per menit** (`429 Too Many Requests`) guna mencegah serangan *brute-force*.
* **Mitigasi SQL Injection & XSS:** Penggunaan **Prisma ORM** menerapkan *parameterized queries* sehingga mencegah SQL Injection, sementara *auto-escaping* JSX pada React bersama header `Content-Security-Policy` dari Helmet meminimalkan risiko XSS.

### 3. Bukti Pengujian (Screenshots)

#### A. Response Login (`accessToken`)
![Response Login JWT](docs/tugas-11/login-token.png)

#### B. Request Header `Authorization: Bearer`
![Request Header Authorization](docs/tugas-11/auth-header.png)

#### C. Akses Endpoint `/buku` Tanpa Token (`401 Unauthorized`)
![Response 401 Unauthorized](docs/tugas-11/unauthorized-401.png)

#### D. HTTP Security Header (`helmet` - Content-Security-Policy)
![Helmet Security Header](docs/tugas-11/helmet-headers.png)

#### E. Password Ter-hash Bcrypt di Database (Prisma Studio)
![Password Hash Bcrypt](docs/tugas-11/prisma-hash.png)

<img width="396" height="234" alt="image" src="https://github.com/user-attachments/assets/77ffbabe-6e3f-41a5-81e2-1dbf1936b3ec" />
<img width="398" height="218" alt="image" src="https://github.com/user-attachments/assets/7f651ec2-15eb-4e1d-b919-ae456faee667" />
<img width="415" height="256" alt="image" src="https://github.com/user-attachments/assets/cd67d450-ed06-4a73-9271-f74c28d389ce" />
<img width="428" height="261" alt="image" src="https://github.com/user-attachments/assets/4d1fa87b-116e-4797-84e1-3a5df36d7e8e" />
<img width="882" height="330" alt="image" src="https://github.com/user-attachments/assets/e175cc6f-55f5-4e3d-86bc-4da881503940" />



---

## Tugas 12: Unit Testing & Optimisasi Performa Frontend (*My Bookshelf*)

### 1. Fungsi JavaScript Murni & Kontrak Fungsi (`src/utils/bookUtils.js`)
Tiga fungsi logika murni dipisahkan ke dalam `src/utils/bookUtils.js` agar mudah diuji dan digunakan ulang di `App.jsx`:

1. **`validateBookForm({ judul, penulis, tahun })`**
   * **Seharusnya:** Mengembalikan `{ isValid: true, errors: {} }` jika judul dan penulis terisi serta tahun berupa bilangan bulat valid antara `1000` hingga tahun saat ini.
   * **Tidak seharusnya:** Meloloskan input kosong, teks yang hanya berisi spasi, bukan angka, atau tahun di luar rentang wajar (misalnya tahun masa depan).
2. **`filterBooks(books, keyword)`**
   * **Seharusnya:** Memfilter daftar buku berdasarkan kecocokan judul atau penulis secara *case-insensitive*, dan mengembalikan salinan seluruh daftar buku jika kata kunci kosong/spasi.
   * **Tidak seharusnya:** Mengubah (memutasi) array asli atau menyebabkan error jika parameter `books` bukan berupa array (`null`/`undefined`).
3. **`calculateReadingStats(books)`**
   * **Seharusnya:** Menghitung total buku, jumlah selesai dibaca, jumlah belum selesai, dan persentase progres baca (dibulatkan).
   * **Tidak seharusnya:** Menghasilkan nilai `NaN` saat daftar buku kosong atau menyebabkan error jika input tidak valid (harus mengembalikan nilai `0`).

### 2. Unit Testing dengan Vitest (`src/utils/bookUtils.test.js`)
Pengujian ditulis menggunakan **Vitest** dengan pola **Arrange–Act–Assert** (total **9 test case**, masing-masing 3 test case per fungsi mencakup *happy path*, *edge case*, dan *invalid input*).

* **Perintah:** `npm test` (`vitest run src/utils`)
* **Hasil:** `1 passed (1)` Test File, `9 passed (9)` Tests — seluruh pengujian lulus.

![Hasil Unit Test Vitest](docs/tugas-12/unit-test.png)

### 3. Audit Performa Awal (Lighthouse — Mobile)
Audit awal dijalankan di Chrome DevTools (Incognito, mode Mobile) pada halaman utama *My Bookshelf*:
* **Skor Awal:** Performance **56**, Accessibility **86**, Best Practices **100**, SEO **82**.
* **3 Rekomendasi Teratas (Insights & Diagnostics):**
  1. **Minify JavaScript** — potensi penghematan **2.798 KiB** (total payload jaringan mencapai **3.727 KiB**).
  2. **Reduce unused JavaScript & CSS** — potensi penghematan **498 KiB** JS dan **21 KiB** CSS.
  3. **Render-blocking requests** — potensi penghematan **300 ms** beserta rantai *Network dependency tree*.

### 4. Optimisasi yang Diterapkan
1. **Debouncing Input Pencarian (`300 ms`):** Menunda pembaruan query pencarian di `App.jsx` menggunakan `setTimeout` + *cleanup* `clearTimeout` agar fungsi `filterBooks` tidak dieksekusi pada setiap ketikan huruf.
2. **Memoisasi dengan `useMemo` & `useCallback`:** Membungkus hasil filter (`filteredBooks`), perhitungan progres baca (`readingStats`), potongan daftar (`displayedBooks`), serta seluruh fungsi handler (`handleAddBuku`, `handleToggleStatus`, `handleDeleteBuku`, `handleLogout`) untuk mencegah komputasi ulang dan *re-render* berlebih.
3. **Pagination / "Muat Lebih Banyak":** Membatasi tampilan awal menjadi **5 buku** per halaman (`ITEMS_PER_PAGE = 5`) dengan tombol *Muat Lebih Banyak*, alih-alih merender seluruh daftar buku sekaligus ke DOM.
4. **Code-Splitting (`React.lazy` & `Suspense`), `preconnect`, & Production Build:** Memisahkan komponen `RekomendasiBuku` ke dalam chunk tersendiri (`1.34 kB`), menambahkan `<link rel="preconnect">` untuk CDN Bootstrap serta `<meta name="description">` di `index.html`, dan membangun versi produksi ter-minify (`npm run build`, ukuran bundle utama menyusut menjadi `72.23 kB` gzip).

### 5. Perbandingan Audit Performa (Sebelum vs Sesudah — Mobile)

| Metrik / Kategori | Sebelum Optimisasi | Sesudah Optimisasi | Perubahan |
| :--- | :---: | :---: | :---: |
| **Performance** | 56 | **98** | **+42 poin** |
| **Accessibility** | 86 | **86** | Tetap |
| **Best Practices** | 100 | **100** | Tetap |
| **SEO** | 82 | **91** | **+9 poin** |
| **First Contentful Paint (FCP)** | 11.4 s | **1.7 s** | **-9.7 dtk** |
| **Largest Contentful Paint (LCP)** | 20.8 s | **2.1 s** | **-18.7 dtk** |
| **Speed Index** | 11.4 s | **1.7 s** | **-9.7 dtk** |
| **Total Blocking Time (TBT)** | 10 ms | **0 ms** | **-10 md** |
| **Cumulative Layout Shift (CLS)** | 0.006 | **0.014** | Zona hijau (< 0.1) |

**Penjelasan Dampak Optimisasi:**
Kombinasi *minification* dan *code-splitting* (`React.lazy`) memangkas ukuran transfer JavaScript secara drastis dari 3.727 KiB menjadi ~72 KiB (gzip), sehingga browser jauh lebih cepat mengunduh, mem-parsing, dan menampilkan elemen utama (FCP turun dari 11,4 dtk menjadi 1,7 dtk dan LCP dari 20,8 dtk menjadi 2,1 dtk). Penambahan `preconnect` mempercepat koneksi ke CDN Bootstrap, sementara *debouncing*, `useMemo`/`useCallback`, dan *pagination* menjaga *main thread* tetap ringan (`TBT 0 ms`) saat pengguna berinteraksi maupun mencari buku. Penambahan `meta description` dan `lang="id"` juga menaikkan skor SEO dari 82 menjadi 91.

### 6. Bukti Screenshot Tahapan & Tampilan Aplikasi

<img width="954" height="511" alt="Screenshot 2026-12-06 222554" src="https://github.com/user-attachments/assets/36d83aac-1448-4816-8ad9-3b8b2f73859a" />
<img width="200" height="440" alt="Screenshot 2026-12-06 222535" src="https://github.com/user-attachments/assets/eb119d76-79a3-44f4-802b-eb4215db6198" />
<img width="622" height="223" alt="Screenshot 2026-12-06 222449" src="https://github.com/user-attachments/assets/3ec8e4dd-2da2-4151-bcf6-ad91f69cc6b3" />
<img width="698" height="446" alt="Screenshot 2026-12-06 222434" src="https://github.com/user-attachments/assets/c847cb95-9776-491f-abca-02763501100f" />
<img width="629" height="233" alt="Screenshot 2026-12-06 220942" src="https://github.com/user-attachments/assets/cfde49a2-90ac-428c-a2a6-f01ea5fb4bef" />
<img width="701" height="320" alt="Screenshot 2026-12-06 220837" src="https://github.com/user-attachments/assets/6fa580ac-4171-4f0e-9596-2439c53c5ddf" />
<img width="572" height="351" alt="Screenshot 2026-12-06 215646" src="https://github.com/user-attachments/assets/85093594-ef77-410b-a36e-fef884c83ea9" />



