import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    meta_title: "",
    meta_description: "",
    image_url: "",
    published: false
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      console.log('Fetching post with ID:', id);
      
      // Use the correct endpoint
      const data = await api(`/posts/edit/${id}`, 'GET', null, token);
      console.log('Post data received:', data);
      
      setFormData({
        title: data.title || "",
        content: data.content || "",
        excerpt: data.excerpt || "",
        meta_title: data.meta_title || "",
        meta_description: data.meta_description || "",
        image_url: data.image_url || "",
        published: data.published || false
      });
    } catch (err) {
      console.error("Error fetching post:", err);
      setError(err.message || "Failed to load post");
      alert("Failed to load post: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleContentChange = (value) => {
    setFormData(prev => ({ ...prev, content: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only JPEG, PNG, GIF, and WebP images are allowed');
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/posts/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Failed to upload image');
      }

      const data = await response.json();
      setFormData(prev => ({ ...prev, image_url: data.imageUrl }));
      alert('Image uploaded successfully!');
    } catch (err) {
      console.error('Error uploading image:', err);
      alert('Failed to upload image: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert("Please enter a title");
      return;
    }

    if (!formData.content.trim()) {
      alert("Please enter content");
      return;
    }

    try {
      setSubmitting(true);
      console.log('Updating post:', id, formData);
      
      await api(`/posts/${id}`, 'PUT', formData, token);
      
      alert("Post updated successfully!");
      navigate('/admin');
    } catch (err) {
      console.error("Error updating post:", err);
      alert("Failed to update post: " + (err.message || "Unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["link", "image", "code-block"],
      ["clean"]
    ]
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

  if (error) {
    return (
      <div className="container" style={{ paddingTop: '5rem', minHeight: '100vh' }}>
        <div className="alert alert-danger">
          <strong>Error:</strong> {error}
        </div>
        <button onClick={() => navigate('/admin')} className="btn btn-primary">
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-secondary)', paddingTop: '5rem' }}>
      <div className="container" style={{ maxWidth: '900px', padding: '2rem 1.5rem 4rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <button 
            onClick={() => navigate('/admin')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '0.9375rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1rem'
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back to Dashboard
          </button>

          <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.5rem' }}>
            Edit Post
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Update your blog post content and settings
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{
            background: 'var(--bg-primary)',
            padding: '2.5rem',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-lg)',
            marginBottom: '2rem'
          }}>
            {/* Title */}
            <div className="form-group">
              <label htmlFor="title">Post Title *</label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter an engaging title..."
                required
              />
            </div>

            {/* Featured Image */}
            <div className="form-group">
              <label htmlFor="image">Featured Image</label>
              {formData.image_url && (
                <div style={{ marginBottom: '1rem' }}>
                  <img 
                    src={formData.image_url} 
                    alt="Featured" 
                    style={{ 
                      maxWidth: '100%', 
                      height: 'auto', 
                      borderRadius: 'var(--radius)',
                      maxHeight: '300px',
                      objectFit: 'cover'
                    }} 
                  />
                </div>
              )}
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                style={{ fontSize: '0.9375rem' }}
              />
              {uploading && <p style={{ color: 'var(--primary)', fontSize: '0.875rem', marginTop: '0.5rem' }}>Uploading...</p>}
              <small style={{ display: 'block', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                Max size: 5MB. Formats: JPG, PNG, GIF, WebP
              </small>
            </div>

            {/* Excerpt */}
            <div className="form-group">
              <label htmlFor="excerpt">Excerpt</label>
              <textarea
                id="excerpt"
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows="3"
                placeholder="Brief summary of your post..."
              />
              <small style={{ display: 'block', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                A short description that appears in post previews
              </small>
            </div>

            {/* Content Editor */}
            <div className="form-group">
              <label>Content *</label>
              <div style={{ 
                background: 'white', 
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)'
              }}>
                <ReactQuill
                  theme="snow"
                  value={formData.content}
                  onChange={handleContentChange}
                  modules={modules}
                  style={{ minHeight: '400px' }}
                />
              </div>
            </div>

            {/* SEO Section */}
            <div style={{
              padding: '1.5rem',
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              marginTop: '2rem'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>
                SEO Settings
              </h3>

              <div className="form-group">
                <label htmlFor="meta_title">Meta Title</label>
                <input
                  id="meta_title"
                  type="text"
                  name="meta_title"
                  value={formData.meta_title}
                  onChange={handleChange}
                  placeholder="SEO optimized title..."
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="meta_description">Meta Description</label>
                <textarea
                  id="meta_description"
                  name="meta_description"
                  value={formData.meta_description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="SEO description for search engines..."
                />
              </div>
            </div>

            {/* Publish Status */}
            <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '2px solid var(--border)' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '600'
              }}>
                <input
                  type="checkbox"
                  name="published"
                  checked={formData.published}
                  onChange={handleChange}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                Publish this post
              </label>
              <small style={{ display: 'block', marginTop: '0.5rem', marginLeft: '2rem', color: 'var(--text-muted)' }}>
                {formData.published ? 'Post will be visible to everyone' : 'Post will be saved as draft'}
              </small>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="btn btn-secondary"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPost;