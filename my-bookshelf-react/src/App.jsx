import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import Header from "./components/Header";
import FormTambah from "./components/FormTambah";
import DaftarBuku from "./components/DaftarBuku";
import Ringkasan from "./components/Ringkasan";
import AuthForm from "./components/AuthForm";
import { validateBookForm, filterBooks, calculateReadingStats } from "./utils/bookUtils";

// Code-splitting: muat komponen rekomendasi secara lazy agar bundle awal lebih ringan
const RekomendasiBuku = lazy(() => import("./components/RekomendasiBuku"));

const ITEMS_PER_PAGE = 5;

export default function App() {
  const [listBuku, setListBuku] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const [token, setToken] = useState(() => localStorage.getItem('accessToken'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  // Optimisasi 1: Debouncing input pencarian (tunggu 300ms setelah user berhenti mengetik)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setVisibleCount(ITEMS_PER_PAGE);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Optimisasi 2: useCallback agar referensi fungsi stabil dan tidak memicu re-render berlebih
  const handleLoginSuccess = useCallback((accessToken, userData) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setListBuku([]);
  }, []);

  useEffect(() => {
    if (!token) return;

    fetch('http://localhost:3000/buku', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          handleLogout();
          return [];
        }
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setListBuku(data);
        }
      })
      .catch((err) => console.error("Gagal narik data:", err));
  }, [token, handleLogout]);

  const handleAddBuku = useCallback(async (bukuBaru) => {
    const tahunValid = Number(bukuBaru.tahunRilis) || 2024;
    const { isValid, errors } = validateBookForm({
      judul: bukuBaru.judul,
      penulis: bukuBaru.penulis,
      tahun: tahunValid,
    });

    if (!isValid) {
      alert(Object.values(errors).join('\n'));
      return;
    }

    try {
      const response = await fetch('http://localhost:3000/buku', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          judul: bukuBaru.judul.trim(),
          penulis: bukuBaru.penulis.trim(),
          tahunRilis: tahunValid,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setListBuku((prev) => [...prev, data]);
      } else {
        alert("Gagal nambahin buku, mungkin judulnya udah ada atau sesi habis!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }, [token]);

  const handleToggleStatus = useCallback(async (id, currentStatus) => {
    try {
      const response = await fetch(`http://localhost:3000/buku/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ sudahDibaca: !currentStatus }),
      });

      if (response.ok) {
        setListBuku((prev) =>
          prev.map((buku) =>
            buku.id === id ? { ...buku, sudahDibaca: !currentStatus } : buku
          )
        );
      } else {
        alert("Gagal ngubah status buku di server!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }, [token]);

  const handleDeleteBuku = useCallback(async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/buku/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setListBuku((prev) => prev.filter((buku) => buku.id !== id));
      } else {
        alert("Gagal menghapus buku di server!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  }, [token]);

  // Optimisasi 3: useMemo untuk menghindari kalkulasi filter & statistik berulang di tiap render
  const filteredBooks = useMemo(
    () => filterBooks(listBuku, debouncedQuery),
    [listBuku, debouncedQuery]
  );

  const readingStats = useMemo(
    () => calculateReadingStats(listBuku),
    [listBuku]
  );

  // Optimisasi 4: Pagination / Load More agar tidak merender seluruh daftar sekaligus
  const displayedBooks = useMemo(
    () => filteredBooks.slice(0, visibleCount),
    [filteredBooks, visibleCount]
  );

  const hasMoreBooks = visibleCount < filteredBooks.length;

  if (!token) {
    return <AuthForm onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-light min-vh-100 pb-5">
      <Header />
      <div className="container">
        <div className="d-flex justify-content-between align-items-center bg-white p-3 rounded shadow-sm mb-4">
          <div>
            <span>
              Halo, <strong>{user?.nama || user?.email}</strong> 👋
            </span>
            <div className="small text-muted">
              Progres baca: {readingStats.selesai}/{readingStats.total} selesai ({readingStats.persentaseSelesai}%)
            </div>
          </div>
          <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="row">
          <div className="col-md-4">
            <FormTambah onAddBuku={handleAddBuku} />
            <Ringkasan totalBuku={readingStats.total} />
            <Suspense fallback={<div className="card p-3 mb-3 text-muted small">Memuat rekomendasi...</div>}>
              <RekomendasiBuku />
            </Suspense>
          </div>
          <div className="col-md-8">
            <div className="mb-3">
              <label htmlFor="search-buku" className="visually-hidden">
                Cari buku berdasarkan judul atau penulis
              </label>
              <input
                id="search-buku"
                type="search"
                className="form-control shadow-sm"
                placeholder="Cari judul atau penulis buku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <DaftarBuku
              listBuku={displayedBooks}
              onToggleStatus={handleToggleStatus}
              onDeleteBuku={handleDeleteBuku}
            />

            {hasMoreBooks && (
              <div className="text-center mt-3">
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                >
                  Muat Lebih Banyak ({filteredBooks.length - visibleCount} buku lagi)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}