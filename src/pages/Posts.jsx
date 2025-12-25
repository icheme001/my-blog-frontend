import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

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

    // Search filter
    if (searchQuery.trim()) {
      result = result.filter(post =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter (by date ranges)
    const now = new Date();
    if (selectedCategory === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      result = result.filter(post => new Date(post.created_at) > weekAgo);
    } else if (selectedCategory === "month") {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      result = result.filter(post => new Date(post.created_at) > monthAgo);
    }

    // Sort
    if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === "oldest") {
      result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sortBy === "title") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    setFilteredPosts(result);
  }, [searchQuery, selectedCategory, sortBy, posts]);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getReadingTime = (content) => {
    const wordsPerMinute = 200;
    const wordCount = content.split(/\s+/).length;
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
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
        <p className="loading-text">Loading articles...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ paddingTop: '4rem', minHeight: '100vh' }}>
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hero Section */}
      <section style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=80')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '4rem 1.5rem 3rem',
        marginBottom: '3rem'
      }}>
        <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
          <h1 style={{ 
            fontSize: '3rem', 
            color: 'white', 
            marginBottom: '1rem',
            fontWeight: '800'
          }}>
            All Articles
          </h1>
          <p style={{ 
            fontSize: '1.25rem', 
            color: 'rgba(255, 255, 255, 0.9)',
            marginBottom: '2rem'
          }}>
            Explore {posts.length} articles from our community
          </p>

          {/* Search Bar */}
          <div style={{
            background: 'white',
            borderRadius: '50px',
            padding: '0.5rem',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            maxWidth: '600px',
            margin: '0 auto'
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
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="container" style={{ marginBottom: '3rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.5rem',
          padding: '1.5rem 2rem',
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow)',
          border: '1px solid var(--border)'
        }}>
          {/* Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              FILTER:
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                className={selectedCategory === 'all' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setSelectedCategory('all')}
              >
                All Time
              </button>
              <button
                className={selectedCategory === 'week' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setSelectedCategory('week')}
              >
                This Week
              </button>
              <button
                className={selectedCategory === 'month' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                onClick={() => setSelectedCategory('month')}
              >
                This Month
              </button>
            </div>
          </div>

          {/* Sort Options */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontWeight: '600', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              SORT BY:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                background: 'var(--bg-primary)',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div style={{ 
          marginTop: '1.5rem', 
          color: 'var(--text-secondary)',
          fontSize: '0.9375rem'
        }}>
          {searchQuery && (
            <p>
              Showing <strong>{filteredPosts.length}</strong> result{filteredPosts.length !== 1 ? 's' : ''} for "<strong>{searchQuery}</strong>"
            </p>
          )}
          {!searchQuery && (
            <p>
              Showing <strong>{filteredPosts.length}</strong> article{filteredPosts.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      {/* Posts Grid */}
      <div className="container" style={{ marginBottom: '5rem' }}>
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
              No Articles Found
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.125rem' }}>
              {searchQuery 
                ? 'Try different keywords or clear your filters' 
                : 'No articles available at the moment'}
            </p>
            {searchQuery && (
              <button 
                className="btn btn-primary btn-lg"
                onClick={() => { 
                  setSearchQuery(''); 
                  setSelectedCategory('all');
                  setSortBy('newest');
                }}
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '2rem'
          }}>
            {filteredPosts.map((post) => (
              <Link
                key={post.id}
                to={`/post/${post.slug}`}
                style={{
                  textDecoration: 'none',
                  color: 'inherit'
                }}
              >
                <article style={{
                  background: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow)',
                  transition: 'all 0.3s ease',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid var(--border-light)',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow)';
                }}>
                  {/* Post Image */}
                  <div style={{
                    height: '200px',
                    background: 'linear-gradient(135deg, var(--primary-light) 0%, var(--bg-tertiary) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    {post.image_url ? (
                      <img 
                        src={post.image_url} 
                        alt={post.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    ) : (
                      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                      </svg>
                    )}
                  </div>

                  {/* Post Content */}
                  <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Author & Date */}
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      marginBottom: '1rem'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: getAuthorColor(post.author_id || 0),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        flexShrink: 0
                      }}>
                        {getAuthorInitials(post.author_name)}
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ 
                          fontWeight: '600', 
                          fontSize: '0.875rem',
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {post.author_name || 'Anonymous'}
                        </div>
                        <div style={{ 
                          fontSize: '0.8125rem', 
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}>
                          <span>{formatDate(post.created_at)}</span>
                          <span>•</span>
                          <span>{getReadingTime(post.content)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 style={{ 
                      fontSize: '1.25rem',
                      fontWeight: '700',
                      marginBottom: '0.75rem',
                      color: 'var(--text-primary)',
                      lineHeight: '1.4',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {post.title}
                    </h3>

                    {/* Excerpt */}
                    <p style={{ 
                      color: 'var(--text-secondary)',
                      fontSize: '0.9375rem',
                      lineHeight: '1.6',
                      marginBottom: '1.5rem',
                      flex: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}>
                      {post.excerpt || post.content.substring(0, 150) + '...'}
                    </p>

                    {/* Read More Link */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: 'var(--primary)',
                      fontWeight: '600',
                      fontSize: '0.9375rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid var(--border)'
                    }}>
                      <span>Read Article</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                        <polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .container > div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  );
};

export default Posts;