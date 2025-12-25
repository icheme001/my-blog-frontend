import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const CreatePost = () => {
  const { user, token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    meta_title: '',
    meta_description: ''
  });
  
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Redirect if not authenticated
  if (!isAuthenticated()) {
    navigate('/login');
    return null;
  }

  // Rich text editor modules
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'code-block'],
      ['clean']
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'color', 'background',
    'link', 'code-block'
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentChange = (value) => {
    setFormData(prev => ({
      ...prev,
      content: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size should be less than 5MB');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }

      setImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      let imageUrl = null;

      // Upload image if exists
      if (image) {
        const formDataImg = new FormData();
        formDataImg.append('image', image);
        
        try {
          const uploadRes = await fetch('http://localhost:5000/api/posts/upload', {
            method: 'POST',
            headers: { 
              'Authorization': `Bearer ${token}`
            },
            body: formDataImg
          });

          if (!uploadRes.ok) {
            const errorData = await uploadRes.json().catch(() => ({}));
            throw new Error(errorData.error || `Upload failed with status ${uploadRes.status}`);
          }

          const uploadData = await uploadRes.json();
          imageUrl = uploadData.imageUrl;
        } catch (uploadErr) {
          console.error('Image upload error:', uploadErr);
          throw new Error(`Failed to upload image: ${uploadErr.message}`);
        }
      }

      // Create post
      const postData = {
        ...formData,
        image_url: imageUrl // Changed from imageUrl to image_url to match DB column
      };

      const response = await api('/posts', 'POST', postData, token);

      if (response) {
        setSuccess(true);
        
        // Reset form
        setFormData({
          title: '',
          content: '',
          excerpt: '',
          meta_title: '',
          meta_description: ''
        });
        setImage(null);
        setImagePreview(null);

        // Show success message and redirect after 2 seconds
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      console.error('Error creating post:', err);
      setError(err.message || 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '5rem', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          marginBottom: '0.75rem',
          fontWeight: '800',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Create New Post
        </h1>
        <p style={{ 
          color: 'var(--text-secondary)', 
          fontSize: '1.125rem' 
        }}>
          Share your thoughts with the world
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="alert alert-success" style={{ marginBottom: '2rem', animation: 'slideIn 0.3s ease' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: '0.5rem' }}>
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <strong>Success!</strong> Your post has been created. Redirecting...
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: '2rem', animation: 'slideIn 0.3s ease' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline', marginRight: '0.5rem' }}>
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} style={{
        background: 'var(--bg-primary)',
        padding: '2.5rem',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border)'
      }}>
        {/* Title */}
        <div className="form-group">
          <label htmlFor="title">
            Post Title <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Enter an engaging title..."
            required
            style={{ fontSize: '1.125rem', fontWeight: '500' }}
          />
          <small style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', display: 'block', marginTop: '0.5rem' }}>
            Keep it catchy and descriptive (recommended: 40-60 characters)
          </small>
        </div>

        {/* Excerpt */}
        <div className="form-group">
          <label htmlFor="excerpt">
            Excerpt
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            value={formData.excerpt}
            onChange={handleInputChange}
            placeholder="A brief summary of your post..."
            rows="3"
            style={{ minHeight: '80px' }}
          />
          <small style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', display: 'block', marginTop: '0.5rem' }}>
            Short description shown in post previews (recommended: 150-160 characters)
          </small>
        </div>

        {/* Featured Image */}
        <div className="form-group">
          <label htmlFor="image">
            Featured Image
          </label>
          
          {imagePreview ? (
            <div style={{
              position: 'relative',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              border: '2px solid var(--border)',
              marginBottom: '1rem'
            }}>
              <img
                src={imagePreview}
                alt="Preview"
                style={{
                  width: '100%',
                  maxHeight: '400px',
                  objectFit: 'cover'
                }}
              />
              <button
                type="button"
                onClick={removeImage}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(239, 68, 68, 0.9)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                  transition: 'var(--transition)',
                  fontWeight: 'bold'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(220, 38, 38, 1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.9)'}
              >
                ×
              </button>
            </div>
          ) : (
            <div style={{
              border: '2px dashed var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '3rem 2rem',
              textAlign: 'center',
              background: 'var(--bg-secondary)',
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--primary)';
              e.currentTarget.style.background = 'var(--primary-light)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.background = 'var(--bg-secondary)';
            }}>
              <input
                type="file"
                id="image"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="image" style={{ cursor: 'pointer', display: 'block' }}>
                <svg 
                  width="48" 
                  height="48" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="1.5"
                  style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }}
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <p style={{ 
                  color: 'var(--text-primary)', 
                  fontWeight: '600',
                  marginBottom: '0.5rem'
                }}>
                  Click to upload image
                </p>
                <p style={{ 
                  color: 'var(--text-muted)', 
                  fontSize: '0.875rem' 
                }}>
                  PNG, JPG, GIF up to 5MB
                </p>
              </label>
            </div>
          )}
          <small style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', display: 'block', marginTop: '0.5rem' }}>
            Optional featured image for your post
          </small>
        </div>

        {/* Content Editor */}
        <div className="form-group">
          <label>
            Content <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <div style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            overflow: 'hidden',
            background: 'white'
          }}>
            <ReactQuill
              theme="snow"
              value={formData.content}
              onChange={handleContentChange}
              modules={modules}
              formats={formats}
              placeholder="Write your post content here..."
              style={{ minHeight: '400px' }}
            />
          </div>
        </div>

        {/* SEO Section */}
        <div style={{
          background: 'var(--bg-secondary)',
          padding: '1.5rem',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem',
          border: '1px solid var(--border)'
        }}>
          <h3 style={{ 
            fontSize: '1.125rem', 
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            SEO Settings (Optional)
          </h3>

          <div className="form-group">
            <label htmlFor="meta_title">Meta Title</label>
            <input
              type="text"
              id="meta_title"
              name="meta_title"
              value={formData.meta_title}
              onChange={handleInputChange}
              placeholder="SEO-friendly title for search engines..."
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="meta_description">Meta Description</label>
            <textarea
              id="meta_description"
              name="meta_description"
              value={formData.meta_description}
              onChange={handleInputChange}
              placeholder="Brief description for search results..."
              rows="2"
              style={{ minHeight: '60px' }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ 
          display: 'flex', 
          gap: '1rem', 
          justifyContent: 'flex-end',
          paddingTop: '1.5rem',
          borderTop: '2px solid var(--border)'
        }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary btn-lg"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading || !formData.title || !formData.content}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              minWidth: '150px',
              justifyContent: 'center'
            }}
          >
            {loading ? (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid white',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }}></div>
                Creating...
              </>
            ) : (
              <>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                Create Post
              </>
            )}
          </button>
        </div>
      </form>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ql-container {
          font-size: 1rem;
          min-height: 400px;
        }

        .ql-editor {
          min-height: 400px;
          font-family: inherit;
        }

        .ql-editor.ql-blank::before {
          color: var(--text-muted);
          font-style: normal;
        }
      `}</style>
    </div>
  );
};

export default CreatePost;