import React, { useState } from 'react';
import { UserCheck, Lock, User, AlertCircle, HelpCircle, UserPlus } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ username, password });
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to server. Ensure backend is running on port 5001.');
      } else {
        setError(err.response?.data?.msg || 'Login failed. Please check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="flex justify-center mb-6">
          <div className="bg-indigo-600 p-4 rounded-2xl shadow-xl shadow-indigo-200">
             <UserCheck size={32} className="text-white" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-black text-gray-900 tracking-tight">
          Admin Gate
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500 font-medium">
          Secure Face Recognition Attendance System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-10 px-8 shadow-2xl shadow-gray-200 rounded-[2.5rem] border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start space-x-3 transition-all">
                <AlertCircle size={20} className="text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700 font-bold">{error}</p>
              </div>
            )}
            
            <div className="space-y-1">
              <label className="block text-sm font-bold text-gray-700 ml-1">
                Username
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                  <User size={18} />
                </div>
                <input
                  type="text"
                  required
                  className="pl-12 block w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-gray-300 font-medium"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-bold text-gray-700 ml-1">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  className="pl-12 block w-full px-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:bg-white focus:border-indigo-500 outline-none transition-all placeholder:text-gray-300 font-medium"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className={`
                  w-full flex justify-center items-center py-4 px-4 rounded-2xl shadow-xl shadow-indigo-100 font-black text-white transition-all duration-300 leading-none
                  ${loading 
                    ? 'bg-indigo-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200 hover:-translate-y-1 active:translate-y-0'}
                `}
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                     <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </svg>
                     <span>VERIFYING...</span>
                  </div>
                ) : (
                  'ENTER SYSTEM'
                )}
              </button>
            </div>
          </form>
          
          <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col items-center space-y-4">
            <p className="text-sm font-bold text-gray-400">
               Need a new admin account?
            </p>
            <Link 
              to="/register" 
              className="inline-flex items-center space-x-2 bg-gray-50 hover:bg-indigo-50 text-indigo-600 px-6 py-3 rounded-2xl font-black transition-all border border-gray-200 hover:border-indigo-200"
            >
              <UserPlus size={18} />
              <span>CREATE ACCOUNT</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
