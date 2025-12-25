import { useEffect, useState } from "react";
import PostCard from "../components/PostCard";
import { api } from "../services/api";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const data = await api("/posts");
        
        let postsArray = [];
        if (Array.isArray(data)) {
          postsArray = data;
        } else if (data && Array.isArray(data.posts)) {
          postsArray = data.posts;
        }

        const publishedPosts = postsArray.filter(post => post.published);
        setPosts(publishedPosts);
        setFilteredPosts(publishedPosts);
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError(err.message || "Failed to load posts");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  useEffect(() => {
    let result = [...posts];

    if (searchQuery.trim()) {
      result = result.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    const now = new Date();
    if (selectedFilter === "recent") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      result = result.filter(post => new Date(post.created_at) > weekAgo);
    } else if (selectedFilter === "month") {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      result = result.filter(post => new Date(post.created_at) > monthAgo);
    }

    setFilteredPosts(result);
  }, [searchQuery, selectedFilter, posts]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getAuthorInitials = (name) => {
    if (!name) return 'A';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getAuthorColor = (id) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    ];
    return colors[id % colors.length];
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column'
      }}>
        <div className="spinner"></div>
        <p className="loading-text">Loading amazing content...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', padding: '4rem 1.5rem' }}>
        <div className="container">
          <div className="alert alert-danger">
            <strong>Error:</strong> {error}
          </div>
        </div>
      </div>
    );
  }

  const featuredPost = filteredPosts[0];
  const remainingPosts = filteredPosts.slice(1);

  return (
    <>
      {/* Hero Section - FULL WIDTH */}
      <section style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '6rem 1.5rem 5rem',
        position: 'relative',
        overflow: 'hidden',
        margin: '0',
        width: '100vw',
        marginLeft: 'calc(-50vw + 50%)'
      }}>
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          filter: 'blur(60px)'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-15%',
          left: '-5%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
          filter: 'blur(80px)'
        }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            <div className="badge" style={{
              background: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              marginBottom: '1.5rem',
              display: 'inline-flex',
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: '600'
            }}>
              📚 Welcome to PAAUBlog
            </div>
            
            <h1 style={{ 
              fontSize: '3.75rem', 
              marginBottom: '1.5rem', 
              color: 'white',
              fontWeight: '800',
              lineHeight: '1.1',
              textShadow: '0 2px 20px rgba(0,0,0,0.1)'
            }}>
              Discover Stories That Matter
            </h1>
            
            <p style={{ 
              fontSize: '1.25rem', 
              color: 'rgba(255, 255, 255, 0.9)',
              marginBottom: '2.5rem',
              lineHeight: '1.7',
              maxWidth: '700px',
              margin: '0 auto 2.5rem'
            }}>
              Join thousands of readers exploring insightful articles on Stories, technology, 
              design, and innovation from expert writers in PAAU and World wide.
            </p>
            
            <div style={{ 
              maxWidth: '650px', 
              margin: '0 auto',
              position: 'relative'
            }}>
              <div style={{
                background: 'white',
                borderRadius: '60px',
                padding: '0.5rem',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <svg 
                  style={{
                    width: '24px',
                    height: '24px',
                    marginLeft: '1rem',
                    color: 'var(--text-muted)'
                  }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    padding: '1rem 0.5rem',
                    fontSize: '1rem',
                    background: 'transparent'
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: 'none',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      marginRight: '0.5rem',
                      color: 'var(--text-muted)',
                      fontSize: '1.5rem'
                    }}
                  >
                    ×
                  </button>
                )}
                <button className="btn btn-primary" style={{
                  borderRadius: '50px',
                  padding: '0.875rem 2rem'
                }}>
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="container" style={{ marginTop: '-2rem', marginBottom: '3rem', position: 'relative', zIndex: 2 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          padding: '1.5rem 2rem',
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--border)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem', fontWeight: '700' }}>
              {searchQuery ? `Search: "${searchQuery}"` : 'Latest Articles'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 0 }}>
              {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'} available
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              className={selectedFilter === 'all' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setSelectedFilter('all')}
            >
              All Time
            </button>
            <button
              className={selectedFilter === 'recent' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setSelectedFilter('recent')}
            >
              This Week
            </button>
            <button
              className={selectedFilter === 'month' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setSelectedFilter('month')}
            >
              This Month
            </button>
          </div>
        </div>
      </div>

      {/* Featured Post with Real Background Image */}
      {featuredPost && !searchQuery && selectedFilter === 'all' && (
        <div className="container" style={{ marginBottom: '4rem' }}>
          <div style={{
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border)',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-8px)';
            e.currentTarget.style.boxShadow = '0 30px 60px -12px rgba(0, 0, 0, 0.25)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
          }}>
            <div className="featured-grid">
              {/* Left side - Background Image */}
              <div style={{
                backgroundImage: `
                  linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%),
                  url('https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80')
                `,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                minHeight: '500px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '3rem',
                position: 'relative'
              }}>
                {/* Dot Pattern Overlay */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.2) 1px, transparent 1px)',
                  backgroundSize: '30px 30px',
                  opacity: 0.4
                }}></div>
                
                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                  <div style={{
                    fontSize: '6rem',
                    marginBottom: '1.5rem',
                    textShadow: '0 10px 30px rgba(0,0,0,0.3)',
                    animation: 'float 3s ease-in-out infinite'
                  }}>
                    ⭐
                  </div>
                  <div style={{
                    background: 'white',
                    color: '#667eea',
                    padding: '0.75rem 2rem',
                    fontSize: '1rem',
                    fontWeight: '700',
                    borderRadius: '50px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                    display: 'inline-block'
                  }}>
                    ✨ Featured Article
                  </div>
                </div>
              </div>
              
              {/* Right side - Content */}
              <div style={{ padding: '3rem' }}>
                <h2 style={{ 
                  fontSize: '2.5rem', 
                  marginBottom: '1.5rem',
                  lineHeight: '1.2',
                  fontWeight: '800',
                  color: 'var(--text-primary)'
                }}>
                  {featuredPost.title}
                </h2>
                
                <p style={{ 
                  color: 'var(--text-secondary)', 
                  marginBottom: '2.5rem',
                  fontSize: '1.125rem',
                  lineHeight: '1.8'
                }}>
                  {featuredPost.excerpt || featuredPost.content.substring(0, 200) + '...'}
                </p>
                
                {/* Author Section */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem',
                  marginBottom: '2.5rem',
                  paddingBottom: '2rem',
                  borderBottom: '2px solid var(--border)'
                }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: getAuthorColor(featuredPost.author_id || 0),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '1.25rem',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
                  }}>
                    {getAuthorInitials(featuredPost.author_name)}
                  </div>
                  <div>
                    <div style={{ fontWeight: '700', color: 'var(--text-primary)', fontSize: '1.125rem' }}>
                      {featuredPost.author_name || 'Anonymous Author'}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {formatDate(featuredPost.created_at)} · 5 min read
                    </div>
                  </div>
                </div>
                
                <a href={`/post/${featuredPost.slug}`} className="btn btn-primary btn-lg" style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  fontSize: '1.125rem',
                  padding: '1rem 2.5rem'
                }}>
                  Read Full Article
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Posts Grid */}
      <div className="container" style={{ marginBottom: '4rem' }}>
        {filteredPosts.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '5rem 2rem',
            background: 'var(--bg-primary)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: '5rem', marginBottom: '1.5rem', opacity: '0.5' }}>📭</div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.75rem' }}>
              {searchQuery ? 'No Results Found' : 'No Posts Available'}
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.125rem' }}>
              {searchQuery ? 'Try different keywords or clear your filters' : 'Start creating amazing content today!'}
            </p>
            {searchQuery && (
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => { setSearchQuery(''); setSelectedFilter('all'); }}
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {!searchQuery && selectedFilter === 'all' && remainingPosts.length > 0 && (
              <h3 style={{ marginBottom: '2rem', fontSize: '1.75rem', fontWeight: '700' }}>More Articles</h3>
            )}
            <div className="posts-grid">
              {(searchQuery || selectedFilter !== 'all' ? filteredPosts : remainingPosts).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* CTA Section - FULL WIDTH */}
      {posts.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '5rem 1.5rem',
          margin: '5rem 0 0 0',
          position: 'relative',
          overflow: 'hidden',
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)'
        }}>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '800px',
            height: '800px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            filter: 'blur(120px)'
          }}></div>
          
          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
              <h2 style={{ 
                fontSize: '3rem', 
                color: 'white', 
                marginBottom: '1.5rem',
                fontWeight: '800'
              }}>
                Join Our Writing Community
              </h2>
              <p style={{ 
                fontSize: '1.25rem', 
                color: 'rgba(255, 255, 255, 0.9)', 
                marginBottom: '3rem',
                lineHeight: '1.8'
              }}>
                Share your insights, connect with readers, and become part of a thriving community of passionate writers.
              </p>
              
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <a href="/register" className="btn btn-lg" style={{
                  background: 'white',
                  color: '#667eea',
                  fontWeight: '700',
                  padding: '1.25rem 3rem',
                  fontSize: '1.125rem',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                }}>
                  Get Started Free
                </a>
                <a href="/posts" className="btn btn-lg" style={{
                  border: '2px solid white',
                  color: 'white',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  padding: '1.25rem 3rem',
                  fontSize: '1.125rem'
                }}>
                  Explore Articles
                </a>
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '2rem',
                marginTop: '4rem',
                padding: '2.5rem',
                background: 'rgba(255, 255, 255, 0.15)',
                borderRadius: 'var(--radius-xl)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
                    {posts.length}+
                  </div>
                  <div style={{ fontSize: '1.125rem', color: 'rgba(255, 255, 255, 0.9)' }}>Articles Published</div>
                </div>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
                    {new Set(posts.map(p => p.author_id)).size}+
                  </div>
                  <div style={{ fontSize: '1.125rem', color: 'rgba(255, 255, 255, 0.9)' }}>Active Writers</div>
                </div>
                <div>
                  <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>10K+</div>
                  <div style={{ fontSize: '1.125rem', color: 'rgba(255, 255, 255, 0.9)' }}>Monthly Readers</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        .featured-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
        }

        .posts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 2rem;
        }

        @media (max-width: 968px) {
          .featured-grid {
            grid-template-columns: 1fr !important;
          }
          .posts-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
};

export default Home;