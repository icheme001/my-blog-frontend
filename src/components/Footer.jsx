import { Link } from "react-router-dom";
import { useState } from "react";
import { api } from "../services/api";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api("/newsletter/subscribe", "POST", { email });
      
      console.log('Newsletter subscription successful:', response);
      setSubscribed(true);
      setEmail("");
      
      // Reset after 5 seconds
      setTimeout(() => setSubscribed(false), 5000);
    } catch (err) {
      console.error("Newsletter subscription error:", err);
      setError(err.message || "Failed to subscribe. Please try again.");
      
      // Clear error after 4 seconds
      setTimeout(() => setError(""), 4000);
    } finally {
      setLoading(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer>
        <div className="container">
          <div className="footer-content">
            {/* About Section */}
            <div className="footer-section">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                  <rect width="32" height="32" rx="8" fill="currentColor" opacity="0.2"/>
                  <path d="M8 12h16M8 16h16M8 20h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                PAAUBlog
              </h3>
              <p style={{ lineHeight: '1.8', marginBottom: '1.5rem' }}>
                Your destination for insightful articles, expert opinions, and the latest trends 
                in technology, design, and innovation. Join our community of passionate readers 
                and writers today.
              </p>
              
              {/* Social Links */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                {[
                  { name: 'Twitter', href: 'https://twitter.com', icon: 'M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z' },
                  { name: 'GitHub', href: 'https://github.com', icon: 'M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z' },
                  { name: 'LinkedIn', href: 'https://linkedin.com', icon: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z' },
                  { name: 'Instagram', href: 'https://instagram.com', icon: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z' }
                ].map((social) => (
                  <a 
                    key={social.name}
                    href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease',
                      color: 'var(--text-muted)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                      e.currentTarget.style.transform = 'translateY(-3px)';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }}
                    aria-label={social.name}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d={social.icon}/>
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h3>Quick Links</h3>
              <Link to="/">Home</Link>
              <Link to="/posts">All Articles</Link>
              <Link to="/admin/create">Write Article</Link>
            </div>

            {/* Categories */}
            <div className="footer-section">
              <h3>Categories</h3>
              <a href="#technology">Technology</a>
              <a href="#design">Design</a>
              <a href="#business">Business</a>
              <a href="#lifestyle">Lifestyle</a>
              <a href="#development">Development</a>
            </div>

            {/* Newsletter */}
            <div className="footer-section">
              <h3>Stay Updated</h3>
              <p style={{ marginBottom: '1.5rem' }}>
                Subscribe to our newsletter and never miss our latest articles and insights.
              </p>
              
              {subscribed ? (
                <div className="alert alert-success" style={{ 
                  padding: '1rem', 
                  marginBottom: '0',
                  animation: 'slideIn 0.3s ease',
                  borderRadius: 'var(--radius-lg)'
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ display: 'inline', marginRight: '0.75rem' }}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <strong>Success!</strong> Check your email to confirm your subscription.
                </div>
              ) : (
                <>
                  {error && (
                    <div className="alert alert-danger" style={{ 
                      padding: '0.75rem', 
                      marginBottom: '1rem',
                      fontSize: '0.875rem',
                      animation: 'slideIn 0.3s ease',
                      borderRadius: 'var(--radius)'
                    }}>
                      {error}
                    </div>
                  )}
                  <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                        style={{
                          flex: 1,
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          background: 'rgba(255, 255, 255, 0.1)',
                          color: 'white',
                          fontSize: '0.875rem'
                        }}
                      />
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                        style={{
                          padding: '0.75rem 1.5rem',
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          minWidth: '110px',
                          justifyContent: 'center'
                        }}
                      >
                        {loading ? (
                          <>
                            <div style={{
                              width: '16px',
                              height: '16px',
                              border: '2px solid rgba(255, 255, 255, 0.3)',
                              borderTop: '2px solid white',
                              borderRadius: '50%',
                              animation: 'spin 0.8s linear infinite'
                            }}></div>
                            Sending...
                          </>
                        ) : (
                          'Subscribe'
                        )}
                      </button>
                    </div>
                    <small style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.75rem' }}>
                      We respect your privacy. Unsubscribe at any time.
                    </small>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="footer-bottom">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <p style={{ marginBottom: 0 }}>
                © {new Date().getFullYear()} BlogSpace. All rights reserved. Built with ❤️ by developers.
              </p>
              
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <Link 
                  to="/privacy" 
                  style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    transition: 'color 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  Privacy Policy
                </Link>
                <Link 
                  to="/terms" 
                  style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    transition: 'color 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  Terms of Service
                </Link>
                <Link 
                  to="/cookies" 
                  style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    transition: 'color 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                >
                  Cookie Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="scroll-to-top"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-xl)',
          transition: 'all 0.3s ease',
          zIndex: 1000
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-5px)';
          e.currentTarget.style.boxShadow = '0 20px 40px rgba(37, 99, 235, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
        }}
        aria-label="Scroll to top"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="18 15 12 9 6 15"/>
        </svg>
      </button>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .footer-content {
            grid-template-columns: 1fr !important;
          }

          .footer-bottom > div {
            flex-direction: column;
            text-align: center;
          }

          .scroll-to-top {
            bottom: 1rem !important;
            right: 1rem !important;
            width: 45px !important;
            height: 45px !important;
          }
        }

        .footer-section input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }

        .footer-section a {
          position: relative;
          display: inline-block;
          transition: all 0.3s ease;
        }

        .footer-section a:hover {
          transform: translateX(5px);
          color: white !important;
        }
      `}</style>
    </>
  );
};

export default Footer;