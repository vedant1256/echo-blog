import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/posts');
        setPosts(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch posts", err);
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-pulse text-xl font-medium text-gray-400">Loading the latest stories...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-10 tracking-tight">
        Latest <span className="text-indigo-600">Stories</span>
      </h1>

      {/* Empty State: If no posts exist yet */}
      {posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300 shadow-sm">
          <h3 className="text-xl font-medium text-gray-900 mb-2">No posts yet</h3>
          <p className="text-gray-500 mb-6">Be the first to share your thoughts with the world.</p>
          <Link to="/create-post" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm">
            Write a Post
          </Link>
        </div>
      ) : (
        /* The Feed */
        <div className="space-y-8">
          {posts.map((post) => (
            <article key={post._id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200">
              <h2 className="text-2xl font-bold text-gray-900 mb-3 hover:text-indigo-600 transition-colors">
                <Link to={`/post/${post._id}`}>{post.title}</Link>
              </h2>
              
              <div className="flex items-center space-x-2 text-sm text-gray-500 mb-5">
                <span className="font-semibold text-gray-700">@{post.author?.username}</span>
                <span>•</span>
                <time>{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</time>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-6">
                {/* Strip HTML tags and show only the first 180 characters as a preview */}
                {post.content.replace(/<[^>]+>/g, '').substring(0, 180)}
                {post.content.replace(/<[^>]+>/g, '').length > 180 ? '...' : ''}
              </p>
              
              <Link 
                to={`/post/${post._id}`} 
                className="inline-flex items-center text-indigo-600 font-semibold hover:text-indigo-800 transition-colors group"
              >
                Read full story 
                {/* A nice little arrow animation on hover */}
                <span className="ml-1 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;