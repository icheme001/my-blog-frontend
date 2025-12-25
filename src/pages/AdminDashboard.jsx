import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const AdminDashboard = () => {
  const { user, token, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    totalComments: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, published, draft

  useEffect(() => {
    if (!user || !isAdmin()) {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [user, isAdmin, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all posts (including unpublished ones for admin)
      const postsData = await api('/posts/admin/all', 'GET', null, token);
      
      setPosts(postsData || []);
      
      // Calculate stats
      const totalPosts = postsData.length;
      const publishedPosts = postsData.filter(p => p.published).length;
      const draftPosts = totalPosts - publishedPosts;
      
      // Get total comments count
      let totalComments = 0;
      for (const post of postsData) {
        try {
          const comments = await api(`/posts/${post.id}/comments`, 'GET');
          totalComments += comments.length;
        } catch (err) {
          console.error(`Error fetching comments for post ${post.id}:`, err);
        }
      }
      
      setStats({
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      // Fallback: try to fetch only published posts
      try {
        const postsData = await api('/posts', 'GET');
        setPosts(postsData || []);
        setStats({
          totalPosts: postsData.length,
          publishedPosts: postsData.length,
          draftPosts: 0,
          totalComments: 0
        });
      } catch (fallbackErr) {
        console.error('Fallback also failed:', fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await api(`/posts/${postId}`, 'DELETE', null, token);
      setPosts(posts.filter(p => p.id !== postId));
      alert('Post deleted successfully');
      fetchDashboardData(); // Refresh stats
    } catch (err) {
      console.error('Error deleting post:', err);
      alert('Failed to delete post');
    }
  };

  const togglePublish = async (postId, currentStatus) => {
    try {
      await api(`/posts/${postId}`, 'PUT', {
        published: !currentStatus
      }, token);
      
      setPosts(posts.map(p => 
        p.id === postId ? { ...p, published: !currentStatus } : p
      ));
      
      alert(`Post ${!currentStatus ? 'published' : 'unpublished'} successfully`);
      fetchDashboardData(); // Refresh stats
    } catch (err) {
      console.error('Error toggling publish status:', err);
      alert('Failed to update post status');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'published') return post.published;
    if (filter === 'draft') return !post.published;
    return true;
  });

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
        <p className="loading-text">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)', paddingTop: '5rem' }}>
      <div className="container" style={{ maxWidth: '1400px', padding: '2rem 1.5rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: '800', 
            marginBottom: '0.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
          }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
              <line x1="3" y1="9" x2="21" y2="9"/>
              <line x1="9" y1="21" x2="9" y2="9"/>
            </svg>
            Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>
            Manage your blog posts and content
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            padding: '2rem',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>
                  {stats.totalPosts}
                </div>
                <div style={{ fontSize: '1rem', opacity: 0.95, marginTop: '0.25rem' }}>
                  Total Posts
                </div>
              </div>
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            padding: '2rem',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 11 12 14 22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>
                  {stats.publishedPosts}
                </div>
                <div style={{ fontSize: '1rem', opacity: 0.95, marginTop: '0.25rem' }}>
                  Published
                </div>
              </div>
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            padding: '2rem',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>
                  {stats.draftPosts}
                </div>
                <div style={{ fontSize: '1rem', opacity: 0.95, marginTop: '0.25rem' }}>
                  Drafts
                </div>
              </div>
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            padding: '2rem',
            borderRadius: 'var(--radius-xl)',
            color: 'white',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', lineHeight: 1 }}>
                  {stats.totalComments}
                </div>
                <div style={{ fontSize: '1rem', opacity: 0.95, marginTop: '0.25rem' }}>
                  Comments
                </div>
              </div>
            </div>
          </div>
        </div>

                {/* Quick Actions */}
        <div style={{
        background: 'var(--bg-primary)',
        padding: '1.5rem',
        borderRadius: 'var(--radius-xl)',
        marginBottom: '2rem',
        boxShadow: 'var(--shadow-md)'
        }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '700' }}>
            Quick Actions
        </h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/admin/users" className="btn btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            Manage Users
            </Link>
            <Link to="/admin/create" className="btn btn-secondary">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="16"/>
                <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            Create New Post
            </Link>
        </div>
        </div>
        {/* Posts Table */}
        <div style={{
          background: 'var(--bg-primary)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-lg)'
        }}>
          {filteredPosts.length === 0 ? (
            <div style={{
              padding: '4rem 2rem',
              textAlign: 'center',
              color: 'var(--text-muted)'
            }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 1rem', opacity: 0.5 }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <h3 style={{ marginBottom: '0.5rem' }}>No posts found</h3>
              <p>Create your first post to get started</p>
              <Link to="/admin/create" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                Create Post
              </Link>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ 
                    background: 'var(--bg-secondary)',
                    borderBottom: '2px solid var(--border)'
                  }}>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>
                      Title
                    </th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>
                      Status
                    </th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontWeight: '600' }}>
                      Date
                    </th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontWeight: '600' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPosts.map((post) => (
                    <tr 
                      key={post.id}
                      style={{ 
                        borderBottom: '1px solid var(--border)',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-secondary)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <Link 
                          to={`/post/${post.slug}`}
                          style={{ 
                            fontWeight: '600',
                            color: 'var(--text-primary)',
                            textDecoration: 'none',
                            display: 'block',
                            maxWidth: '400px'
                          }}
                        >
                          {post.title}
                        </Link>
                        <div style={{ 
                          fontSize: '0.875rem', 
                          color: 'var(--text-muted)',
                          marginTop: '0.25rem'
                        }}>
                          by {post.author_name || 'Unknown'}
                        </div>
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <span 
                          className={`badge ${post.published ? 'badge-success' : 'badge-warning'}`}
                          style={{ fontSize: '0.8125rem' }}
                        >
                          {post.published ? '✓ Published' : '○ Draft'}
                        </span>
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-secondary)' }}>
                        {formatDate(post.created_at)}
                      </td>
                      <td style={{ padding: '1.25rem 1.5rem' }}>
                        <div style={{ 
                          display: 'flex', 
                          gap: '0.5rem', 
                          justifyContent: 'flex-end',
                          flexWrap: 'wrap'
                        }}>
                          <Link
                            to={`/admin/edit/${post.id}`}
                            className="btn btn-secondary btn-sm"
                            title="Edit"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                            </svg>
                          </Link>
                          <button
                            onClick={() => togglePublish(post.id, post.published)}
                            className={`btn btn-sm ${post.published ? 'btn-warning' : 'btn-success'}`}
                            title={post.published ? 'Unpublish' : 'Publish'}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              {post.published ? (
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                              ) : (
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                              )}
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="btn btn-danger btn-sm"
                            title="Delete"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;