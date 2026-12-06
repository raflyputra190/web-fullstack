import { describe, it, expect } from 'vitest';
import { validateBookForm, filterBooks, calculateReadingStats } from './bookUtils';

describe('validateBookForm', () => {
  it('harus valid jika judul, penulis, dan tahun terisi benar (happy path)', () => {
    // Arrange
    const input = { judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', tahun: 2005 };

    // Act
    const result = validateBookForm(input);

    // Assert
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('harus gagal jika judul atau penulis hanya berisi spasi (edge case)', () => {
    // Arrange
    const input = { judul: '   ', penulis: '', tahun: 2020 };

    // Act
    const result = validateBookForm(input);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors.judul).toBeDefined();
    expect(result.errors.penulis).toBeDefined();
  });

  it('harus gagal jika tahun di luar rentang wajar atau bukan angka (invalid input)', () => {
    // Arrange
    const input = { judul: 'Atomic Habits', penulis: 'James Clear', tahun: 2099 };

    // Act
    const result = validateBookForm(input);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors.tahun).toBeDefined();
  });
});

describe('filterBooks', () => {
  const sampleBooks = [
    { id: 1, judul: 'Clean Code', penulis: 'Robert C. Martin' },
    { id: 2, judul: 'Bumi Manusia', penulis: 'Pramoedya Ananta Toer' },
    { id: 3, judul: 'Atomic Habits', penulis: 'James Clear' },
  ];

  it('harus memfilter buku berdasarkan judul atau penulis secara case-insensitive (happy path)', () => {
    // Arrange
    const keyword = 'clean';

    // Act
    const result = filterBooks(sampleBooks, keyword);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].judul).toBe('Clean Code');
  });

  it('harus mengembalikan seluruh daftar buku jika keyword kosong/spasi (edge case)', () => {
    // Arrange
    const keyword = '   ';

    // Act
    const result = filterBooks(sampleBooks, keyword);

    // Assert
    expect(result).toHaveLength(3);
    expect(result).not.toBe(sampleBooks); // memastikan tidak merujuk array yang sama
  });

  it('harus mengembalikan array kosong jika input books tidak valid (invalid input)', () => {
    // Arrange
    const invalidBooks = null;

    // Act
    const result = filterBooks(invalidBooks, 'bumi');

    // Assert
    expect(result).toEqual([]);
  });
});

describe('calculateReadingStats', () => {
  it('harus menghitung total, selesai, belum selesai, dan persentase dengan benar (happy path)', () => {
    // Arrange
    const books = [
      { id: 1, selesai: true },
      { id: 2, selesai: true },
      { id: 3, selesai: false },
      { id: 4, selesai: false },
    ];

    // Act
    const stats = calculateReadingStats(books);

    // Assert
    expect(stats).toEqual({
      total: 4,
      selesai: 2,
      belumSelesai: 2,
      persentaseSelesai: 50,
    });
  });

  it('harus mengembalikan 0 dan tidak NaN jika daftar buku kosong (edge case)', () => {
    // Arrange
    const books = [];

    // Act
    const stats = calculateReadingStats(books);

    // Assert
    expect(stats).toEqual({
      total: 0,
      selesai: 0,
      belumSelesai: 0,
      persentaseSelesai: 0,
    });
  });

  it('harus tetap aman jika input bukan array (invalid input)', () => {
    // Arrange
    const invalidInput = undefined;

    // Act
    const stats = calculateReadingStats(invalidInput);

    // Assert
    expect(stats.total).toBe(0);
    expect(stats.persentaseSelesai).toBe(0);
  });
});