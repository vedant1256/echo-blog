import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const EditPost = () => {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link'],
      ['clean']
    ],
  };

  // Fetch the existing post data when the page loads
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/posts/${id}`);
        
        // Security check: Only the author should see the edit form
        if (response.data.author._id !== user?.id) {
          setError('You are not authorized to edit this post.');
          setLoading(false);
          return;
        }

        setTitle(response.data.title);
        setContent(response.data.content);
        setLoading(false);
      } catch (err) {
        setError('Failed to load post data.');
        setLoading(false);
      }
    };
    
    if (user) fetchPost();
  }, [id, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!content || content === '<p><br></p>') {
      setError('Post content cannot be empty.');
      return;
    }

    try {
      // Send a PUT request to update the post
      await axios.put(
        `http://localhost:5000/api/posts/${id}`,
        { title, content },
        { headers: { 'x-auth-token': token } }
      );
      navigate(`/post/${id}`); // Redirect back to the single post page
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update post');
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <div className="animate-pulse text-xl font-medium text-gray-400">Loading editor...</div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">
          Edit <span className="text-indigo-600">Story</span>
        </h2>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}
        
        {/* Only show form if there is no authorization error */}
        {!error.includes('authorized') && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input 
                type="text" 
                placeholder="Story Title" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
                className="w-full px-0 py-4 text-4xl font-extrabold border-0 border-b border-gray-200 focus:ring-0 focus:border-indigo-600 outline-none bg-transparent placeholder-gray-300 transition-colors"
              />
            </div>
            
            <div className="h-96 pb-12">
              <ReactQuill 
                theme="snow" 
                value={content} 
                onChange={setContent} 
                modules={modules}
                className="h-full mt-4"
                placeholder="Update your story..."
              />
            </div>

            <div className="flex justify-end pt-8 space-x-4">
              <button 
                type="button"
                onClick={() => navigate(`/post/${id}`)}
                className="px-6 py-3 text-gray-600 font-semibold rounded-xl hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm text-lg"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditPost;