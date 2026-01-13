const express = require('express');
const router = express.Router();
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const supabase = require('../config/supabase');
const { authenticate } = require('../middleware/auth');

// Create admin Supabase client with service role key for admin operations
const createAdminClient = () => {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );
};

/**
 * @route   PUT /api/profile/update
 * @desc    Update user profile (email or password)
 * @access  Private
 */
router.put('/update', authenticate, async (req, res) => {
  try {
    const { email, password } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!email && !password) {
      return res.status(400).json({ 
        error: 'Bad Request', 
        message: 'Please provide either email or password to update.' 
      });
    }

    // Prepare update object
    const updateData = {};
    if (email) {
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ 
          error: 'Bad Request', 
          message: 'Invalid email format.' 
        });
      }
      updateData.email = email;
    }

    if (password) {
      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({ 
          error: 'Bad Request', 
          message: 'Password must be at least 6 characters long.' 
        });
      }
      updateData.password = password;
    }

    // Update user using admin API
    // Create a fresh admin client to ensure service role key is used
    const adminClient = createAdminClient();
    const { data, error } = await adminClient.auth.admin.updateUserById(
      userId,
      updateData
    );

    if (error) {
      console.error('Error updating user:', error);
      return res.status(400).json({ 
        error: 'Update Failed', 
        message: error.message || 'Failed to update user profile.' 
      });
    }

    res.json({ 
      message: 'Profile updated successfully', 
      user: {
        id: data.user.id,
        email: data.user.email,
        updated_at: data.user.updated_at
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error', 
      message: 'Failed to update profile.' 
    });
  }
});

/**
 * @route   DELETE /api/profile/delete
 * @desc    Delete user profile and all associated tasks
 * @access  Private
 */
router.delete('/delete', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const token = req.headers.authorization?.split(' ')[1];

    // Step 1: Delete all tasks belonging to the user
    // Use user's token for RLS to work
    const { createClient } = require('@supabase/supabase-js');
    const userSupabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY,
      {
        global: {
          headers: {
            Authorization: `Bearer ${token}`
          }
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const { error: tasksError } = await userSupabase
      .from('tasks')
      .delete()
      .eq('user_id', userId);

    if (tasksError) {
      console.error('Error deleting tasks:', tasksError);
      // Continue with user deletion even if task deletion fails
    } else {
      console.log(`Deleted all tasks for user ${userId}`);
    }

    // Step 2: Delete the user from Supabase Auth using admin API
    // Create a fresh admin client to ensure service role key is used
    const adminClient = createAdminClient();
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);

    if (deleteError) {
      console.error('Error deleting user:', deleteError);
      return res.status(400).json({ 
        error: 'Delete Failed', 
        message: deleteError.message || 'Failed to delete user account.' 
      });
    }

    res.json({ 
      message: 'User account and all associated tasks deleted successfully' 
    });
  } catch (error) {
    console.error('Profile delete error:', error);
    res.status(500).json({ 
      error: 'Internal Server Error', 
      message: 'Failed to delete profile.' 
    });
  }
});

module.exports = router;
