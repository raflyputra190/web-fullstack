import { useState } from 'react';

export default function AuthForm({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const url = isRegister
      ? 'http://localhost:3000/auth/register'
      : 'http://localhost:3000/auth/login';

    const payload = isRegister ? { nama, email, password } : { email, password };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || `Error ${res.status}: Gagal memproses permintaan`);
        return;
      }

      if (isRegister) {
        setSuccess('Registrasi berhasil! Silakan login pakai akun barumu.');
        setIsRegister(false);
        setPassword('');
      } else {
        onLoginSuccess(data.accessToken, data.user);
      }
    } catch (err) {
      setError('Gagal terhubung ke server backend.');
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow-sm border-primary" style={{ maxWidth: '420px', width: '100%' }}>
        <div className="card-header bg-primary text-white text-center py-3">
          <h4 className="mb-0">📚 My Bookshelf</h4>
          <small>{isRegister ? 'Buat Akun Baru' : 'Masuk ke Rak Bukumu'}</small>
        </div>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {success && <div className="alert alert-success py-2">{success}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="mb-3">
                <label className="form-label fw-bold">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Masukkan nama..."
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-bold">Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Password</label>
              <input
                type="password"
                className="form-control"
                placeholder="Masukkan password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary w-100 fw-bold">
              {isRegister ? 'Daftar Sekarang' : 'Login'}
            </button>
          </form>

          <div className="text-center mt-3">
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                setSuccess('');
              }}
            >
              {isRegister ? 'Sudah punya akun? Login di sini' : 'Belum punya akun? Daftar di sini'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}