import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const SinglePost = () => {
  const { id } = useParams();
  const navigate = useNavigate(); // Added for deletion redirect
  const { user, token } = useContext(AuthContext);

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, commentsRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/posts/${id}`),
          axios.get(`http://localhost:5000/api/comments/${id}`)
        ]);
        setPost(postRes.data);
        setComments(commentsRes.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load the post.');
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await axios.post(
        `http://localhost:5000/api/comments/${id}`,
        { content: newComment },
        { headers: { 'x-auth-token': token } }
      );
      setComments([response.data, ...comments]);
      setNewComment(''); 
    } catch (err) {
      alert('Failed to post comment.');
    }
  };

  // Logic to handle post deletion
  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post? This cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/api/posts/${id}`, {
          headers: { 'x-auth-token': token }
        });
        navigate('/'); // Redirect to home after deletion
      } catch (err) {
        alert('Failed to delete the post.');
      }
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <div className="animate-pulse text-xl font-medium text-gray-400">Loading story...</div>
    </div>
  );
  
  if (error || !post) return (
    <div className="max-w-2xl mx-auto mt-12 p-4 bg-red-50 text-red-600 rounded-lg text-center font-medium border border-red-100">
      {error || 'Post not found'}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
      
      {/* --- THE BLOG POST --- */}
      <article className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100 mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight tracking-tight">
          {post.title}
        </h1>
        
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-lg">
              {post.author?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-gray-900 font-semibold">{post.author?.username}</p>
              <p className="text-gray-500 text-sm">
                {new Date(post.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Conditional Rendering: Show Edit/Delete buttons ONLY if logged in user is the author */}
          {user && user.id === post.author?._id && (
            <div className="flex space-x-3">
              <Link 
                to={`/edit-post/${post._id}`}
                className="px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                Edit
              </Link>
              <button 
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </div>

        <div 
          className="prose prose-lg prose-indigo max-w-none text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {/* --- THE COMMENT SECTION --- */}
      <section className="bg-gray-50 p-8 rounded-2xl border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-8 flex items-center">
          Discussion 
          <span className="ml-3 bg-indigo-100 text-indigo-700 py-1 px-3 rounded-full text-sm font-semibold">
            {comments.length}
          </span>
        </h2>

        {user ? (
          <form onSubmit={handleCommentSubmit} className="mb-10 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <textarea
              placeholder="What are your thoughts?"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows="3"
              required
              className="w-full border-none focus:ring-0 resize-none text-gray-700 placeholder-gray-400 bg-transparent outline-none"
            />
            <div className="flex justify-end mt-2 pt-3 border-t border-gray-100">
              <button 
                type="submit" 
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
              >
                Post Comment
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-10 text-center py-8 bg-white rounded-xl border border-gray-200 shadow-sm">
            <p className="text-gray-600 mb-4">Join the conversation to share your thoughts.</p>
            <div className="space-x-4">
              <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-800">Log in</Link>
              <span className="text-gray-300">|</span>
              <Link to="/register" className="text-indigo-600 font-semibold hover:text-indigo-800">Sign up</Link>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment._id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center space-x-2 mb-3">
                <span className="font-bold text-gray-900">{comment.author?.username}</span>
                <span className="text-gray-400 text-sm">•</span>
                <span className="text-gray-500 text-sm">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-gray-700 leading-relaxed">{comment.content}</p>
            </div>
          ))}
          
          {comments.length === 0 && (
            <div className="text-center py-10 text-gray-500 font-medium">
              No comments yet. Be the first to start the conversation!
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default SinglePost;