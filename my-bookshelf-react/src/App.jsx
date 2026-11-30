import { useState, useEffect } from 'react';
import Header from "./components/Header";
import FormTambah from "./components/FormTambah";
import DaftarBuku from "./components/DaftarBuku";
import Ringkasan from "./components/Ringkasan";
import RekomendasiBuku from "./components/RekomendasiBuku";
import AuthForm from "./components/AuthForm";

export default function App() {
  const [listBuku, setListBuku] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLoginSuccess = (accessToken, userData) => {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setListBuku([]);
  };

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
  }, [token]);

  const handleAddBuku = async (bukuBaru) => {
    try {
      const response = await fetch('http://localhost:3000/buku', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          judul: bukuBaru.judul,
          penulis: bukuBaru.penulis,
          tahunRilis: Number(bukuBaru.tahunRilis) || 2024,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setListBuku([...listBuku, data]);
      } else {
        alert("Gagal nambahin buku, mungkin judulnya udah ada atau sesi habis!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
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
        const updatedList = listBuku.map((buku) =>
          buku.id === id ? { ...buku, sudahDibaca: !currentStatus } : buku
        );
        setListBuku(updatedList);
      } else {
        alert("Gagal ngubah status buku di server!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleDeleteBuku = async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/buku/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setListBuku(listBuku.filter((buku) => buku.id !== id));
      } else {
        alert("Gagal menghapus buku di server!");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  if (!token) {
    return <AuthForm onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-light min-vh-100 pb-5">
      <Header />
      <div className="container">
        <div className="d-flex justify-content-between align-items-center bg-white p-3 rounded shadow-sm mb-4">
          <span>
            Halo, <strong>{user?.nama || user?.email}</strong> 👋
          </span>
          <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="row">
          <div className="col-md-4">
            <FormTambah onAddBuku={handleAddBuku} />
            <Ringkasan totalBuku={listBuku.length} />
            <RekomendasiBuku />
          </div>
          <div className="col-md-8">
            <DaftarBuku
              listBuku={listBuku}
              onToggleStatus={handleToggleStatus}
              onDeleteBuku={handleDeleteBuku}
            />
          </div>
        </div>
      </div>
    </div>
  );
}