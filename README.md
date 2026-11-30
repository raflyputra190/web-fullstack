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



