import React, { useState, useEffect, useRef } from 'react';
import { usersApi } from '../api/api';
import Webcam from 'react-webcam';
import {
  UserPlus,
  Trash2,
  Camera,
  Check,
  X,
  AlertCircle,
  MoreVertical,
  Briefcase,
  Layers,
  Search
} from 'lucide-react';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserData, setNewUserData] = useState({ name: '', role: '', department: '' });
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedFrames, setCapturedFrames] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const webcamRef = useRef(null);
  const captureIntervalRef = useRef(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await usersApi.getUsers();
      setUsers(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegistering(true);
    try {
      const response = await usersApi.register(newUserData);
      setSelectedUserId(response.data.user.id);
      setIsCapturing(true);
      setNewUserData({ name: '', role: '', department: '' });
      setShowAddModal(false);
    } catch (err) {
      alert(err.response?.data?.msg || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const startCapturing = () => {
    setCapturedFrames([]);
    let count = 0;
    captureIntervalRef.current = setInterval(() => {
      if (!webcamRef.current) return;
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        count++;
        setCapturedFrames(prev => [...prev, imageSrc].slice(0, 30));
        if (count >= 30) {
          clearInterval(captureIntervalRef.current);
          captureIntervalRef.current = null;
        }
      }
    }, 200);
  };

  const stopCapturing = () => {
    if (captureIntervalRef.current) {
      clearInterval(captureIntervalRef.current);
      captureIntervalRef.current = null;
    }
  };

  const saveFaceData = async () => {
    if (capturedFrames.length < 5) {
      alert('Please capture more frames for better accuracy (min 5)');
      return;
    }
    // Stop any ongoing capture before saving
    stopCapturing();
    setLoading(true);
    try {
      await usersApi.captureFaces(selectedUserId, capturedFrames);
      alert('Face data saved successfully! Status will now show Face Registered.');
      setIsCapturing(false);
      setCapturedFrames([]);
      fetchUsers();
    } catch (err) {
      const msg = err.response && err.response.data ? err.response.data.msg : 'Failed to save face data';
      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await usersApi.deleteUser(id);
        fetchUsers();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md group">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
          <input
            type="text"
            placeholder="Search users or departments..."
            className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400 font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-6 rounded-2xl transition-all duration-300 shadow-lg shadow-indigo-100 hover:-translate-y-0.5"
        >
          <UserPlus size={20} />
          <span>Add New User</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 font-bold text-gray-400 uppercase text-[11px] tracking-widest">
              <th className="px-8 py-5">User Info</th>
              <th className="px-8 py-5">Department & Role</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredUsers.length > 0 ? filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-lg border border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                      {user.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 tracking-tight">{user.name}</p>
                      <p className="text-xs text-gray-400 font-medium">ID: #{user.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2 text-sm text-gray-600 font-semibold">
                      <Layers size={14} className="text-indigo-400" />
                      <span>{user.department}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-400 font-medium ml-0.5">
                      <Briefcase size={14} />
                      <span>{user.role}</span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-5">
                  {user.has_embeddings ? (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                      <Check size={12} />
                      <span>Face Registered</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-wider border border-amber-200">
                      <AlertCircle size={12} />
                      <span>Pending Face Scan</span>
                    </span>
                  )}
                </td>
                <td className="px-8 py-5 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    <button
                      onClick={() => { setSelectedUserId(user.id); setIsCapturing(true); }}
                      className="p-2.5 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all duration-200 border border-transparent hover:border-indigo-200"
                      title="Update Face Scan"
                    >
                      <Camera size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 border border-transparent hover:border-red-100"
                      title="Delete User"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" className="px-8 py-20 text-center text-gray-400 font-medium">
                  {loading ? 'Loading users...' : 'No users found matching your search.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md p-10 relative border border-gray-100 animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-6 right-6 p-2.5 hover:bg-gray-100 rounded-2xl text-gray-400 hover:text-gray-900 transition-colors"
            >
              <X size={20} />
            </button>
            <h3 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Register New User</h3>
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-600 ml-1">Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-600 ml-1">Role / Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Developer"
                  className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-600 ml-1">Department</label>
                <input
                  type="text"
                  placeholder="e.g. Engineering"
                  className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400 font-medium"
                  value={newUserData.department}
                  onChange={(e) => setNewUserData({ ...newUserData, department: e.target.value })}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={registering}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-indigo-50 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
              >
                {registering ? 'Processing...' : 'Register and Proceed to Scan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Face Capture Modal */}
      {isCapturing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl p-8 lg:p-12 relative animate-in fade-in zoom-in duration-500">
            <button
              onClick={() => { stopCapturing(); setIsCapturing(false); }}
              className="absolute top-8 right-8 p-3 hover:bg-gray-100 rounded-2xl text-gray-400 transition-colors"
            >
              <X size={24} />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div>
                  <h3 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">Face Data Capture</h3>
                  <p className="mt-3 text-gray-500 font-medium leading-relaxed">
                    Position your face in the center of the frame. Move slightly to capture different angles for better accuracy.
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-5 bg-gray-50 rounded-2xl border border-gray-100 shadow-sm">
                    <span className="font-bold text-gray-700">Samples Captured</span>
                    <span className={`px-4 py-1.5 rounded-xl font-black text-sm border shadow-sm ${capturedFrames.length >= 20 ? 'bg-emerald-100 text-emerald-700 border-emerald-200 shadow-emerald-50' : 'bg-indigo-100 text-indigo-700 border-indigo-200 shadow-indigo-50'}`}>
                      {capturedFrames.length} / 30
                    </span>
                  </div>

                  <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden shadow-inner">
                    <div
                      className="bg-indigo-600 h-full transition-all duration-300 ease-out shadow-lg shadow-indigo-200"
                      style={{ width: `${(capturedFrames.length / 30) * 100}%` }}
                    />
                  </div>

                  <div className="flex gap-4">
                    {!captureIntervalRef.current ? (
                      <button
                        onClick={startCapturing}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all duration-300 shadow-lg shadow-indigo-100 flex items-center justify-center space-x-3 group uppercase tracking-widest text-sm"
                      >
                        <Camera size={20} className="group-hover:scale-125 transition-transform" />
                        <span>Start Scanning</span>
                      </button>
                    ) : (
                      <button
                        onClick={stopCapturing}
                        className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-black py-4 rounded-2xl transition-all duration-300 shadow-lg shadow-amber-100 flex items-center justify-center space-x-3 uppercase tracking-widest text-sm"
                      >
                        <X size={20} />
                        <span>Stop Capture</span>
                      </button>
                    )}

                    <button
                      onClick={saveFaceData}
                      disabled={capturedFrames.length < 5}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl transition-all duration-300 shadow-lg shadow-emerald-100 disabled:opacity-40 disabled:scale-100 hover:-translate-y-1 active:scale-95 uppercase tracking-widest text-sm"
                    >
                      Save Biometric Data
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative group rounded-[2.5rem] overflow-hidden shadow-2xl border-[12px] border-white ring-1 ring-gray-100 bg-gray-900 aspect-square lg:aspect-auto h-full min-h-[400px]">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover rounded-[1.5rem]"
                  videoConstraints={{ facingMode: "user", width: 1280, height: 720 }}
                />

                {/* Visual Guides */}
                <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-12 h-12 border-t-8 border-l-8 border-indigo-500/50 rounded-tl-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="w-12 h-12 border-t-8 border-r-8 border-indigo-500/50 rounded-tr-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                  <div className="mx-auto w-48 h-64 border-4 border-dashed border-white/30 rounded-[50%] flex items-center justify-center">
                    <div className="text-white/20 text-xs font-black uppercase tracking-tighter">Center Face Here</div>
                  </div>
                  <div className="flex justify-between">
                    <div className="w-12 h-12 border-b-8 border-l-8 border-indigo-500/50 rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="w-12 h-12 border-b-8 border-r-8 border-indigo-500/50 rounded-br-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                </div>

                {captureIntervalRef.current && (
                  <div className="absolute inset-0 bg-indigo-600/10 flex items-center justify-center animate-pulse">
                    <div className="h-2 w-full bg-white/40 absolute top-[var(--scan-pos,0%)] shadow-[0_0_15px_white] transition-[top]"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Captured Slots */}
            <div className="mt-12 grid grid-cols-5 md:grid-cols-10 gap-3">
              {[...Array(30)].map((_, i) => (
                <div key={i} className={`aspect-square rounded-xl border-2 transition-all duration-500 overflow-hidden shadow-sm ${capturedFrames[i] ? 'border-indigo-500 scale-100' : 'border-dashed border-gray-200 scale-95 opacity-50'}`}>
                  {capturedFrames[i] && <img src={capturedFrames[i]} className="w-full h-full object-cover" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
