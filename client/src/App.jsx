import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ShieldCheck, LogOut, LayoutDashboard, Calendar, Camera } from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ImageProcessor from './pages/ImageProcessor';
import CalendarWidget from './pages/CalendarWidget';

function App() {
    const [session, setSession] = useState(null);

    useEffect(() => {
        // Check local storage for simple auth persistence
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setSession(JSON.parse(savedUser));
        }
    }, []);

    const handleLogout = () => {
        setSession(null);
        localStorage.removeItem('user');
    };

    return (
        <Router>
            <div className="app-container">
                {session && (
                    <nav className="sidebar">
                        <div className="logo">
                            <ShieldCheck size={32} />
                            <span>BNI Admin</span>
                        </div>

                        <div className="nav-links">
                            <Link to="/" className="nav-item">
                                <LayoutDashboard size={20} />
                                <span>Dashboard</span>
                            </Link>
                            <Link to="/image-processor" className="nav-item">
                                <Camera size={20} />
                                <span>OCR Camera</span>
                            </Link>
                            <Link to="/calendar" className="nav-item">
                                <Calendar size={20} />
                                <span>Calendar</span>
                            </Link>
                        </div>

                        <button onClick={handleLogout} className="logout-btn">
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </nav>
                )}

                <main className={session ? 'main-content' : 'full-screen'}>
                    <Routes>
                        <Route
                            path="/login"
                            element={!session ? <Login setSession={setSession} /> : <Navigate to="/" />}
                        />
                        <Route
                            path="/"
                            element={session ? <Dashboard /> : <Navigate to="/login" />}
                        />
                        <Route
                            path="/image-processor"
                            element={session ? <ImageProcessor /> : <Navigate to="/login" />}
                        />
                        <Route
                            path="/calendar"
                            element={session ? <CalendarWidget /> : <Navigate to="/login" />}
                        />
                    </Routes>
                </main>
            </div>

            <style>{`
        .app-container {
          display: flex;
          min-height: 100vh;
        }
        
        .sidebar {
          width: 250px;
          background: #fff;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          border-right: 1px solid #e2e8f0;
          position: fixed;
          height: 100vh;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 1.25rem;
          color: var(--primary);
          margin-bottom: 3rem;
        }

        .nav-links {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          color: var(--text-light);
          text-decoration: none;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .nav-item:hover {
          background-color: #f7fafc;
          color: var(--primary);
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background: none;
          color: var(--danger);
          width: 100%;
          text-align: left;
        }

        .logout-btn:hover {
          background-color: #fff5f5;
        }

        .main-content {
          margin-left: 250px;
          flex: 1;
          padding: 2rem;
          background-color: var(--background);
        }

        .full-screen {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--background);
        }
      `}</style>
        </Router>
    );
}

export default App;
