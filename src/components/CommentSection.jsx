// ===============================
// src/components/CommentSection.jsx
// ===============================
import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';

const CommentSection = ({ comments, postId, refreshComments }) => {
  const { user } = useContext(AuthContext);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const handleEdit = async (comment) => {
    setEditingCommentId(comment.id);
    setEditingText(comment.comment);
  };

  const saveEdit = async (id) => {
    await fetch(`http://localhost:5000/api/comments/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({ comment: editingText })
    });
    setEditingCommentId(null);
    refreshComments();
  };

  const deleteComment = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    await fetch(`http://localhost:5000/api/comments/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user.token}` }
    });
    refreshComments();
  };

  return (
    <div className='comments'>
      {comments.map((comment) => (
        <div key={comment.id} className='comment'>
          {editingCommentId === comment.id ? (
            <>
              <input value={editingText} onChange={e => setEditingText(e.target.value)} />
              <button onClick={() => saveEdit(comment.id)}>Save</button>
            </>
          ) : (
            <p>{comment.comment}</p>
          )}
          {user?.id === comment.user_id && (
            <div className='comment-actions'>
              <button onClick={() => handleEdit(comment)}>Edit</button>
              <button onClick={() => deleteComment(comment.id)}>Delete</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default CommentSection;