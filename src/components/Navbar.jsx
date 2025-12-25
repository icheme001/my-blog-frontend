import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { user, logout, loading } = useAuth();

  // Debug: Log user state whenever it changes
  useEffect(() => {
    console.log('Navbar - Current user:', user);
    console.log('Navbar - Full user object:', JSON.stringify(user, null, 2));
    console.log('Navbar - User role:', user?.role);
    console.log('Navbar - Is admin?', user?.role === 'admin');
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // Don't render navigation items until user data is loaded
  if (loading) {
    return (
      <nav style={{
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border)'
      }}>
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect width="32" height="32" rx="8" fill="currentColor" opacity="0.1"/>
                <path d="M8 12h16M8 16h16M8 20h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span style={{ fontWeight: '800', fontSize: '1.5rem' }}>PAAUBlog</span>
            </span>
          </Link>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Loading...</div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <nav style={{
        background: isScrolled ? 'rgba(255, 255, 255, 0.95)' : 'var(--bg-primary)',
        backdropFilter: isScrolled ? 'blur(10px)' : 'none',
        transition: 'all 0.3s ease'
      }}>
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <svg 
                width="32" 
                height="32" 
                viewBox="0 0 32 32" 
                fill="none"
                style={{ transition: 'transform 0.3s ease' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'rotate(180deg)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'rotate(0deg)'}
              >
                <rect width="32" height="32" rx="8" fill="currentColor" opacity="0.1"/>
                <path d="M8 12h16M8 16h16M8 20h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <span style={{ fontWeight: '800', fontSize: '1.5rem' }}>PAAUBlog</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <ul className="nav-links nav-links-desktop">
            <li>
              <Link to="/" className={isActive('/') && location.pathname === '/' ? 'active' : ''}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                  Home
                </span>
              </Link>
            </li>

            <li>
              <Link to="/posts" className={isActive('/posts') ? 'active' : ''}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                  Articles
                </span>
              </Link>
            </li>

            {user && (
              <>
                <li>
                  <Link to="/admin/create" className={isActive('/admin/create') ? 'active' : ''}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="16"/>
                        <line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                      Create
                    </span>
                  </Link>
                </li>

                {/* FIXED: More explicit admin check */}
                {user && user.role && user.role === 'admin' && (
                  <li>
                    <Link 
                      to="/admin" 
                      className={location.pathname === '/admin' ? 'active' : ''}
                      style={{
                        background: location.pathname === '/admin' ? 'var(--primary-light)' : 'transparent',
                        padding: '0.5rem 1rem',
                        borderRadius: 'var(--radius)',
                        color: location.pathname === '/admin' ? 'var(--primary-dark)' : 'inherit'
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                          <line x1="3" y1="9" x2="21" y2="9"/>
                          <line x1="9" y1="21" x2="9" y2="9"/>
                        </svg>
                        <strong>Dashboard</strong>
                      </span>
                    </Link>
                  </li>
                )}
              </>
            )}
          </ul>

          {/* User Menu / Auth Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {user ? (
              <div className="user-menu-desktop" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.5rem 1rem',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '0.875rem'
                  }}>
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {user.name}
                    </span>
                    {user.role === 'admin' && (
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.125rem 0.375rem' }}>
                        Admin
                      </span>
                    )}
                  </div>
                </div>

                <button 
                  onClick={handleLogout}
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-buttons-desktop" style={{ display: 'flex', gap: '0.75rem' }}>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="btn btn-secondary btn-sm mobile-menu-toggle"
              style={{ padding: '0.5rem' }}
              aria-label="Toggle menu"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {isMobileMenuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </>
                ) : (
                  <>
                    <line x1="3" y1="12" x2="21" y2="12"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <line x1="3" y1="18" x2="21" y2="18"/>
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="mobile-menu" style={{
            background: 'var(--bg-primary)',
            borderTop: '1px solid var(--border)',
            padding: '1rem',
            animation: 'slideDown 0.3s ease'
          }}>
            <ul style={{
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <li>
                <Link 
                  to="/" 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius)',
                    background: location.pathname === '/' ? 'var(--primary-light)' : 'transparent',
                    color: location.pathname === '/' ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    fontWeight: '500',
                    textDecoration: 'none'
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                  Home
                </Link>
              </li>

              <li>
                <Link 
                  to="/posts"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius)',
                    background: location.pathname === '/posts' ? 'var(--primary-light)' : 'transparent',
                    color: location.pathname === '/posts' ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    fontWeight: '500',
                    textDecoration: 'none'
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  Articles
                </Link>
              </li>

              {user && (
                <>
                  <li>
                    <Link 
                      to="/admin/create"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        borderRadius: 'var(--radius)',
                        background: location.pathname === '/admin/create' ? 'var(--primary-light)' : 'transparent',
                        color: location.pathname === '/admin/create' ? 'var(--primary-dark)' : 'var(--text-secondary)',
                        fontWeight: '500',
                        textDecoration: 'none'
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="16"/>
                        <line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                      Create Post
                    </Link>
                  </li>

                  {/* FIXED: More explicit admin check for mobile */}
                  {user && user.role && user.role === 'admin' && (
                    <li>
                      <Link 
                        to="/admin"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius)',
                          background: location.pathname === '/admin' ? 'var(--success)' : 'var(--primary-light)',
                          color: location.pathname === '/admin' ? 'white' : 'var(--primary-dark)',
                          fontWeight: '700',
                          textDecoration: 'none',
                          border: '2px solid',
                          borderColor: location.pathname === '/admin' ? 'var(--success)' : 'var(--primary)'
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                          <line x1="3" y1="9" x2="21" y2="9"/>
                          <line x1="9" y1="21" x2="9" y2="9"/>
                        </svg>
                        📊 Admin Dashboard
                      </Link>
                    </li>
                  )}
                </>
              )}

              {!user && (
                <li style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to="/login" className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                      Login
                    </Link>
                    <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                      Sign Up
                    </Link>
                  </div>
                </li>
              )}

              {user && (
                <li style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', marginTop: '0.5rem' }}>
                  <button 
                    onClick={handleLogout}
                    className="btn btn-danger btn-sm"
                    style={{ width: '100%', justifyContent: 'center', gap: '0.5rem' }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </div>
        )}
      </nav>

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .mobile-menu-toggle {
          display: none;
        }

        @media (max-width: 768px) {
          .nav-links-desktop,
          .user-menu-desktop,
          .auth-buttons-desktop {
            display: none !important;
          }

          .mobile-menu-toggle {
            display: flex !important;
          }

          .nav-logo span {
            font-size: 1.25rem !important;
          }

          .nav-logo svg {
            width: 28px !important;
            height: 28px !important;
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;