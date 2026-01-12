import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';

function Login({ setSession }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                setSession(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Connection refused. Is the server running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-card">
            <div className="header">
                <ShieldCheck size={48} color="var(--primary)" />
                <h1>BNI Admin</h1>
                <p>Member Management System</p>
            </div>

            <form onSubmit={handleSubmit}>
                {error && <div className="error-message">{error}</div>}

                <div className="form-group">
                    <label>Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="admin"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="admin123"
                        required
                    />
                </div>

                <button type="submit" className="btn-primary w-full" disabled={loading}>
                    {loading ? 'Authenticating...' : 'Sign In'}
                </button>
            </form>

            <div className="footer">
                Default: admin / admin123
            </div>

            <style>{`
        .login-card {
          background: white;
          padding: 2.5rem;
          border-radius: 16px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          width: 100%;
          max-width: 400px;
        }
        .header {
          text-align: center;
          margin-bottom: 2rem;
        }
        .header p {
          color: var(--text-light);
        }
        .form-group {
          margin-bottom: 1rem;
        }
        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          font-size: 0.9rem;
        }
        .form-group input {
          width: 100%;
          box-sizing: border-box; 
        }
        .w-full {
          width: 100%;
          padding: 0.75rem;
          font-size: 1rem;
        }
        .error-message {
          background-color: #fed7d7;
          color: #c53030;
          padding: 0.75rem;
          border-radius: 6px;
          margin-bottom: 1rem;
          text-align: center;
          font-size: 0.9rem;
        }
        .footer {
          margin-top: 1.5rem;
          text-align: center;
          font-size: 0.85rem;
          color: var(--text-light);
        }
      `}</style>
        </div>
    );
}

export default Login;
