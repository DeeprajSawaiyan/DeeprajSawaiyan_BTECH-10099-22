import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { supabase } from '../App';

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  
  // Update form state
  const [updateForm, setUpdateForm] = useState({
    email: '',
    password: ''
  });
  const [updateMessage, setUpdateMessage] = useState({ type: '', text: '' });

  // Delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    // Get current session and user
    const getSession = async () => {
      try {
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error getting session:', error);
          navigate('/login');
          return;
        }

        if (!currentSession) {
          navigate('/login');
          return;
        }

        setSession(currentSession);
        setUser(currentSession.user);
        setUpdateForm(prev => ({
          ...prev,
          email: currentSession.user.email || ''
        }));
      } catch (error) {
        console.error('Error:', error);
        navigate('/login');
      }
    };

    getSession();
  }, [navigate]);

  // Handle update form input change
  const handleUpdateChange = (e) => {
    const { name, value } = e.target;
    setUpdateForm(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear message when user starts typing
    setUpdateMessage({ type: '', text: '' });
  };

  // Handle update profile submission
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUpdateMessage({ type: '', text: '' });

    try {
      // Validate that at least one field is provided
      if (!updateForm.email && !updateForm.password) {
        setUpdateMessage({ 
          type: 'error', 
          text: 'Please provide either email or password to update.' 
        });
        setLoading(false);
        return;
      }

      // Validate email format if provided
      if (updateForm.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateForm.email)) {
          setUpdateMessage({ 
            type: 'error', 
            text: 'Invalid email format.' 
          });
          setLoading(false);
          return;
        }
      }

      // Validate password length if provided
      if (updateForm.password && updateForm.password.length < 6) {
        setUpdateMessage({ 
          type: 'error', 
          text: 'Password must be at least 6 characters long.' 
        });
        setLoading(false);
        return;
      }

      // Prepare update data (only include fields that have values)
      const updateData = {};
      if (updateForm.email) updateData.email = updateForm.email;
      if (updateForm.password) updateData.password = updateForm.password;

      // Get access token from session
      const token = session?.access_token;
      if (!token) {
        setUpdateMessage({ 
          type: 'error', 
          text: 'Session expired. Please log in again.' 
        });
        setLoading(false);
        return;
      }

      // Call backend API
      const response = await axios.put(
        '/api/profile/update',
        updateData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setUpdateMessage({ 
        type: 'success', 
        text: 'Profile updated successfully!' 
      });

      // Clear password field after successful update
      setUpdateForm(prev => ({
        ...prev,
        password: ''
      }));

      // Refresh session if email was updated
      if (updateForm.email) {
        const { data: { session: newSession } } = await supabase.auth.getSession();
        if (newSession) {
          setSession(newSession);
          setUser(newSession.user);
        }
      }
    } catch (error) {
      console.error('Update error:', error);
      setUpdateMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Failed to update profile. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle delete account
  const handleDeleteAccount = async () => {
    setDeleteLoading(true);

    try {
      // Get access token from session
      const token = session?.access_token;
      if (!token) {
        alert('Session expired. Please log in again.');
        navigate('/login');
        return;
      }

      // Call backend API
      await axios.delete(
        '/api/profile/delete',
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Sign out from Supabase
      await supabase.auth.signOut();

      // Clear local storage
      localStorage.clear();
      sessionStorage.clear();

      // Redirect to signup
      navigate('/signup', { replace: true });
    } catch (error) {
      console.error('Delete error:', error);
      alert(error.response?.data?.message || 'Failed to delete account. Please try again.');
      setDeleteLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!user || !session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
            <p className="mt-1 text-sm text-gray-500">Manage your account settings</p>
          </div>

          <div className="px-6 py-5 space-y-8">
            {/* Update Profile Section */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Update Profile</h2>
              
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={updateForm.email}
                    onChange={handleUpdateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter new email"
                  />
                </div>

                {/* Password Field */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={updateForm.password}
                    onChange={handleUpdateChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter new password (min 6 characters)"
                    minLength={6}
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Leave empty if you don't want to change the password
                  </p>
                </div>

                {/* Message Display */}
                {updateMessage.text && (
                  <div
                    className={`p-3 rounded-md ${
                      updateMessage.type === 'success'
                        ? 'bg-green-50 text-green-800 border border-green-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {updateMessage.text}
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </button>
              </form>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200"></div>

            {/* Delete Account Section */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-2">Delete Account</h2>
              <p className="text-sm text-gray-500 mb-4">
                Once you delete your account, there is no going back. This will permanently delete
                your account and all associated tasks.
              </p>

              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-6 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Delete Account
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800 font-medium mb-2">
                      Are you sure you want to delete your account?
                    </p>
                    <p className="text-xs text-red-600">
                      This action cannot be undone. All your tasks will be permanently deleted.
                    </p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleDeleteAccount}
                      disabled={deleteLoading}
                      className="px-6 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deleteLoading ? 'Deleting...' : 'Yes, Delete My Account'}
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeleteLoading(false);
                      }}
                      disabled={deleteLoading}
                      className="px-6 py-2 bg-gray-200 text-gray-800 font-medium rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
