export function validateBookForm({ judul, penulis, tahun }) {
  const errors = {};
  const currentYear = new Date().getFullYear();

  if (!judul || typeof judul !== 'string' || judul.trim().length === 0) {
    errors.judul = 'Judul buku wajib diisi';
  }

  if (!penulis || typeof penulis !== 'string' || penulis.trim().length === 0) {
    errors.penulis = 'Nama penulis wajib diisi';
  }

  const parsedYear = Number(tahun);
  if (!tahun || Number.isNaN(parsedYear) || !Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > currentYear) {
    errors.tahun = `Tahun terbit harus antara 1000 sampai ${currentYear}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterBooks(books, keyword = '') {
  if (!Array.isArray(books)) return [];
  const normalized = String(keyword || '').trim().toLowerCase();
  if (!normalized) return [...books];

  return books.filter((book) => {
    const judul = (book.judul || '').toLowerCase();
    const penulis = (book.penulis || '').toLowerCase();
    return judul.includes(normalized) || penulis.includes(normalized);
  });
}

export function calculateReadingStats(books) {
  if (!Array.isArray(books) || books.length === 0) {
    return { total: 0, selesai: 0, belumSelesai: 0, persentaseSelesai: 0 };
  }

  const total = books.length;
  const selesai = books.filter((b) => Boolean(b.sudahDibaca || b.selesai || b.isComplete)).length;
  const belumSelesai = total - selesai;
  const persentaseSelesai = Math.round((selesai / total) * 100);

  return { total, selesai, belumSelesai, persentaseSelesai };
}