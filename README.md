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
