import { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // The editor's styling

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Customizing the editor toolbar
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link'],
      ['clean']
    ],
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // ReactQuill empty state is '<p><br></p>', so we check if it's genuinely empty
    if (!token) {
      setError('You must be logged in to publish a story.');
      return;
    }
    if (!content || content === '<p><br></p>') {
      setError('Post content cannot be empty.');
      return;
    }

    try {
      await axios.post(
        'http://localhost:5000/api/posts',
        { title, content },
        { headers: { 'x-auth-token': token } }
      );
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-8 tracking-tight">
          Write a New <span className="text-indigo-600">Story</span>
        </h2>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}
        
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
          
          {/* THE NEW RICH TEXT EDITOR */}
          <div className="h-96 pb-12">
            <ReactQuill 
              theme="snow" 
              value={content} 
              onChange={setContent} 
              modules={modules}
              className="h-full mt-4"
              placeholder="Tell your story..."
            />
          </div>

          <div className="flex justify-end pt-8">
            <button 
              type="submit" 
              className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm text-lg"
            >
              Publish Story
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;