import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const Post = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, token, isAdmin } = useAuth();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [slug]);

  useEffect(() => {
    if (post) {
      fetchComments();
      if (user) {
        checkIfLiked();
      }
    }
  }, [post, user]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const data = await api(`/posts/${slug}`);
      setPost(data);
      setLikeCount(data.like_count || 0);
    } catch (err) {
      console.error("Error fetching post:", err);
      setError(err.message || "Failed to load post");
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      setLoadingComments(true);
      const data = await api(`/posts/${post.id}/comments`);
      setComments(data || []);
    } catch (err) {
      console.error("Error fetching comments:", err);
    } finally {
      setLoadingComments(false);
    }
  };

  const checkIfLiked = async () => {
    try {
      const data = await api(`/posts/${post.id}/likes/check`, 'GET', null, token);
      setLiked(data.liked || false);
    } catch (err) {
      console.error("Error checking like status:", err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      await api(`/posts/${post.id}`, 'DELETE', null, token);
      alert('Post deleted successfully');
      navigate('/');
    } catch (err) {
      console.error('Error deleting post:', err);
      alert('Failed to delete post');
    }
  };

  const handleLike = async () => {
    if (!user) {
      alert('Please login to like this post');
      navigate('/login');
      return;
    }

    try {
      if (liked) {
        // Unlike
        await api(`/posts/${post.id}/likes`, 'DELETE', null, token);
        setLiked(false);
        setLikeCount(prev => prev - 1);
      } else {
        // Like
        await api(`/posts/${post.id}/likes`, 'POST', null, token);
        setLiked(true);
        setLikeCount(prev => prev + 1);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
      alert('Failed to update like. Please try again.');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      alert('Please login to comment');
      navigate('/login');
      return;
    }

    if (!newComment.trim()) {
      alert('Please enter a comment');
      return;
    }

    try {
      setSubmittingComment(true);
      const data = await api(`/posts/${post.id}/comments`, 'POST', {
        comment: newComment
      }, token);
      
      // Add new comment to the list
      setComments(prev => [data, ...prev]);
      setNewComment("");
      alert('Comment posted successfully!');
    } catch (err) {
      console.error('Error posting comment:', err);
      alert('Failed to post comment. Please try again.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api(`/comments/${commentId}`, 'DELETE', null, token);
      setComments(prev => prev.filter(c => c.id !== commentId));
      alert('Comment deleted successfully');
    } catch (err) {
      console.error('Error deleting comment:', err);
      alert('Failed to delete comment');
    }
  };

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
    const text = content.replace(/<[^>]*>/g, '');
    const wordCount = text.split(/\s+/).length;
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

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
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
        <p className="loading-text">Loading post...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container" style={{ paddingTop: '4rem', minHeight: '100vh' }}>
        <div className="alert alert-danger">
          <strong>Error:</strong> {error || 'Post not found'}
        </div>
        <Link to="/" className="btn btn-primary">
          ← Back to Home
        </Link>
      </div>
    );
  }

  return (
    <>
      {/* Hero Section with Image */}
      <article>
        <div style={{
          background: post.image_url 
            ? `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.7)), url(${post.image_url})`
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '8rem 1.5rem 4rem',
          position: 'relative'
        }}>
          <div className="container" style={{ maxWidth: '900px' }}>
            {/* Breadcrumb */}
            <div style={{ marginBottom: '2rem' }}>
              <Link 
                to="/" 
                style={{ 
                  color: 'rgba(255,255,255,0.9)', 
                  fontSize: '0.9375rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back to Articles
              </Link>
            </div>

            {/* Title */}
            <h1 style={{ 
              color: 'white',
              fontSize: '3.5rem',
              fontWeight: '800',
              marginBottom: '1.5rem',
              lineHeight: '1.1',
              textShadow: '0 2px 20px rgba(0,0,0,0.3)'
            }}>
              {post.title}
            </h1>

            {/* Meta Info */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2rem',
              flexWrap: 'wrap',
              color: 'rgba(255,255,255,0.95)',
              fontSize: '0.9375rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: getAuthorColor(post.author_id || 0),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                }}>
                  {getAuthorInitials(post.author_name)}
                </div>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '1rem' }}>
                    {post.author_name || 'Anonymous'}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>
                    {formatDate(post.created_at)} · {getReadingTime(post.content)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="container" style={{ 
          maxWidth: '800px', 
          marginTop: '-3rem',
          position: 'relative',
          zIndex: 1
        }}>
          {/* Action Buttons (Admin OR Post Owner) */}
          {(isAdmin() || (user && user.id === post.author_id)) && (
            <div style={{
              background: 'var(--bg-primary)',
              padding: '1rem 1.5rem',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '2rem',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--border)',
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'flex-end'
            }}>
              <Link 
                to={`/admin/edit/${post.id}`}
                className="btn btn-secondary btn-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Post
              </Link>
              <button
                onClick={handleDelete}
                className="btn btn-danger btn-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                </svg>
                Delete
              </button>
            </div>
          )}

          {/* Main Content Card */}
          <div style={{
            background: 'var(--bg-primary)',
            padding: '3rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border)',
            marginBottom: '3rem'
          }}>
            {/* Excerpt */}
            {post.excerpt && (
              <div style={{
                fontSize: '1.25rem',
                fontWeight: '500',
                color: 'var(--text-secondary)',
                paddingBottom: '2rem',
                marginBottom: '2rem',
                borderBottom: '2px solid var(--border)',
                fontStyle: 'italic',
                lineHeight: '1.8'
              }}>
                {post.excerpt}
              </div>
            )}

            {/* Content */}
            <div 
              style={{
                fontSize: '1.125rem',
                lineHeight: '1.8',
                color: 'var(--text-primary)'
              }}
              className="post-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Engagement Section */}
            <div style={{
              paddingTop: '2rem',
              marginTop: '2rem',
              borderTop: '2px solid var(--border)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                justifyContent: 'space-between',
                flexWrap: 'wrap'
              }}>
                {/* Like Button */}
                <button
                  onClick={handleLike}
                  className="btn btn-outline"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: liked ? 'var(--primary-light)' : 'transparent',
                    borderColor: liked ? 'var(--primary)' : 'var(--border)',
                    color: liked ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill={liked ? 'currentColor' : 'none'}
                    stroke="currentColor" 
                    strokeWidth="2"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  <span style={{ fontWeight: '600' }}>{likeCount}</span>
                  {liked ? 'Liked' : 'Like'}
                </button>

                {/* Share Buttons */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      alert('Link copied to clipboard!');
                    }}
                    className="btn btn-secondary btn-sm"
                    title="Copy link"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                    </svg>
                  </button>
                  <a
                    href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(window.location.href)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                    title="Share on Twitter"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div style={{
            background: 'var(--bg-primary)',
            padding: '3rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border)',
            marginBottom: '3rem'
          }}>
            <h2 style={{ 
              fontSize: '1.75rem', 
              fontWeight: '700', 
              marginBottom: '2rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              Comments ({comments.length})
            </h2>

            {/* Comment Form */}
            {user ? (
              <form onSubmit={handleCommentSubmit} style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: getAuthorColor(user.id || 0),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '0.875rem',
                    flexShrink: 0
                  }}>
                    {getAuthorInitials(user.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share your thoughts..."
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '1rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid var(--border)',
                        background: 'var(--bg-secondary)',
                        fontSize: '0.9375rem',
                        resize: 'vertical',
                        fontFamily: 'inherit'
                      }}
                    />
                    <div style={{ 
                      display: 'flex', 
                      gap: '0.75rem', 
                      marginTop: '0.75rem',
                      justifyContent: 'flex-end'
                    }}>
                      <button
                        type="button"
                        onClick={() => setNewComment("")}
                        className="btn btn-secondary btn-sm"
                        disabled={!newComment.trim() || submittingComment}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={!newComment.trim() || submittingComment}
                      >
                        {submittingComment ? 'Posting...' : 'Post Comment'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            ) : (
              <div style={{
                padding: '2rem',
                background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
                marginBottom: '2rem'
              }}>
                <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                  Sign in to join the conversation
                </p>
                <Link to="/login" className="btn btn-primary btn-sm">
                  Sign In
                </Link>
              </div>
            )}

            {/* Comments List */}
            {loadingComments ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div className="spinner" style={{ margin: '0 auto' }}></div>
              </div>
            ) : comments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {comments.map((comment) => (
                  <div 
                    key={comment.id}
                    style={{
                      display: 'flex',
                      gap: '1rem',
                      padding: '1.5rem',
                      background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: getAuthorColor(comment.user_id || 0),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '0.875rem',
                      flexShrink: 0
                    }}>
                      {getAuthorInitials(comment.user_name)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.75rem',
                        marginBottom: '0.5rem',
                        flexWrap: 'wrap'
                      }}>
                        <span style={{ fontWeight: '600', fontSize: '0.9375rem' }}>
                          {comment.user_name || 'Anonymous'}
                        </span>
                        <span style={{ 
                          color: 'var(--text-muted)', 
                          fontSize: '0.8125rem' 
                        }}>
                          {getTimeAgo(comment.created_at)}
                        </span>
                        {(user?.id === comment.user_id || isAdmin()) && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            style={{
                              marginLeft: 'auto',
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.75rem',
                              color: 'var(--danger)',
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              borderRadius: 'var(--radius-sm)'
                            }}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p style={{ 
                        margin: 0, 
                        color: 'var(--text-secondary)',
                        lineHeight: '1.6',
                        fontSize: '0.9375rem'
                      }}>
                        {comment.comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: '3rem 1rem',
                color: 'var(--text-muted)'
              }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 1rem', opacity: 0.5 }}>
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </div>

          {/* Author Bio Card */}
          <div style={{
            background: 'var(--bg-secondary)',
            padding: '2rem',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border)',
            marginBottom: '3rem'
          }}>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: getAuthorColor(post.author_id || 0),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1.5rem',
                flexShrink: 0,
                boxShadow: 'var(--shadow-md)'
              }}>
                {getAuthorInitials(post.author_name)}
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>
                  Written by {post.author_name || 'Anonymous'}
                </h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                  Content creator and writer passionate about sharing knowledge and insights.
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '5rem'
          }}>
            <Link to="/posts" className="btn btn-secondary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              All Articles
            </Link>
            <Link to="/" className="btn btn-primary">
              Home
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              </svg>
            </Link>
          </div>
        </div>
      </article>

      <style>{`
        .post-content h1,
        .post-content h2,
        .post-content h3,
        .post-content h4,
        .post-content h5,
        .post-content h6 {
          margin-top: 2rem;
          margin-bottom: 1rem;
          font-weight: 700;
          line-height: 1.3;
        }

        .post-content h1 { font-size: 2.25rem; }
        .post-content h2 { font-size: 2rem; }
        .post-content h3 { font-size: 1.75rem; }
        .post-content h4 { font-size: 1.5rem; }

        .post-content p {
          margin-bottom: 1.5rem;
        }

        .post-content ul,
        .post-content ol {
          margin-bottom: 1.5rem;
          padding-left: 2rem;
        }

        .post-content li {
          margin-bottom: 0.5rem;
        }

        .post-content a {
          color: var(--primary);
          text-decoration: underline;
        }

        .post-content img {
          max-width: 100%;
          height: auto;
          border-radius: var(--radius-lg);
          margin: 2rem 0;
        }

        .post-content blockquote {
          border-left: 4px solid var(--primary);
          padding-left: 1.5rem;
          margin: 2rem 0;
          font-style: italic;
          color: var(--text-secondary);
        }

        .post-content pre {
          background: var(--bg-tertiary);
          padding: 1.5rem;
          border-radius: var(--radius);
          overflow-x: auto;
          margin: 1.5rem 0;
          border: 1px solid var(--border);
        }

        .post-content code {
          background: var(--bg-tertiary);
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-sm);
          font-family: 'Courier New', monospace;
          font-size: 0.9em;
        }

        .post-content pre code {
          background: transparent;
          padding: 0;
        }

        @media (max-width: 768px) {
          .post-content h1 { font-size: 1.75rem; }
          .post-content h2 { font-size: 1.5rem; }
          .post-content h3 { font-size: 1.25rem; }
        }
      `}</style>
    </>
  );
};

export default Post;