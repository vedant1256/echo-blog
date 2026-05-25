import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
        <h2>
          <Link to="/" className="text-2xl font-extrabold tracking-tight text-gray-900">
            <span className="text-indigo-600">Echo</span>Blog
          </Link>
        </h2>
        
        <div className="flex items-center space-x-6">
          <Link to="/" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors duration-200">
            Home
          </Link>
          
          {user ? (
            <>
              <Link to="/create-post" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors duration-200">
                Write
              </Link>
              <div className="hidden sm:flex items-center space-x-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                <span className="text-sm text-gray-500">@</span>
                <span className="text-sm font-semibold text-gray-700">{user.username}</span>
              </div>
              <button 
                onClick={handleLogout} 
                className="bg-gray-900 text-white px-5 py-2 rounded-lg hover:bg-gray-800 transition-colors duration-200 text-sm font-medium shadow-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 font-medium hover:text-indigo-600 transition-colors duration-200">
                Login
              </Link>
              <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors duration-200 text-sm font-medium shadow-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;