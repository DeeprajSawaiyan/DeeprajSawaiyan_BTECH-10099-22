const supabase = require('../config/supabase');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Helper function to create Supabase client with user's JWT token
// Using anon key with user token allows RLS policies to work correctly
const createUserClient = (userToken) => {
  // Use anon key if available, otherwise fall back to service key
  // Anon key with user token = RLS enforced
  // Service key = RLS bypassed (but we want RLS to work)
  const apiKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_KEY;
  
  return createClient(
    process.env.SUPABASE_URL,
    apiKey,
    {
      global: {
        headers: {
          Authorization: `Bearer ${userToken}`
        }
      },
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  );
};

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for the logged-in user
 * @access  Private
 */
const getTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;
    const token = req.headers.authorization?.split(' ')[1];

    // Create a Supabase client with user's JWT token to pass RLS
    const userSupabase = createUserClient(token);

    // Start building the query
    let query = userSupabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    // Add status filter if provided
    if (status) {
      // Validate status value
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }
      query = query.eq('status', status);
    }

    // Execute query
    const { data, error } = await query;

    if (error) {
      console.error('Error fetching tasks:', error);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to fetch tasks.'
      });
    }

    res.json(data || []);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch tasks.'
    });
  }
};

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
const createTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, status, due_date } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    // Validation
    if (!title || title.trim() === '') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Task title is required.'
      });
    }

    // Validate status if provided
    if (status) {
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }
    }

    // Prepare task data
    const taskData = {
      title: title.trim(),
      description: description ? description.trim() : null,
      status: status || 'pending',
      due_date: due_date || null,
      user_id: userId
    };

    // Create a Supabase client with user's JWT token to pass RLS
    const userSupabase = createUserClient(token);

    // Insert task using user context
    const { data, error } = await userSupabase
      .from('tasks')
      .insert([taskData])
      .select()
      .single();

    if (error) {
      console.error('Error creating task:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message || 'Failed to create task.'
      });
    }

    res.status(201).json(data);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to create task.'
    });
  }
};

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update a task
 * @access  Private
 */
const updateTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const taskId = req.params.id;
    const { title, description, status, due_date } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    // Create a Supabase client with user's JWT token to pass RLS
    // Create a Supabase client with user's JWT token to pass RLS
    const userSupabase = createUserClient(token);

    // Check if task exists and belongs to user
    const { data: existingTask, error: fetchError } = await userSupabase
      .from('tasks')
      .select('*')
      .eq('id', taskId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !existingTask) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Task not found or you do not have permission to update it.'
      });
    }

    // Validate status if provided
    if (status) {
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }
    }

    // Prepare update data (only include fields that are provided)
    const updateData = {};
    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Task title cannot be empty.'
        });
      }
      updateData.title = title.trim();
    }
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }
    if (status !== undefined) {
      updateData.status = status;
    }
    if (due_date !== undefined) {
      updateData.due_date = due_date || null;
    }

    // If no fields to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'No fields provided to update.'
      });
    }

    // Update task
    const { data, error } = await userSupabase
      .from('tasks')
      .update(updateData)
      .eq('id', taskId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error updating task:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message || 'Failed to update task.'
      });
    }

    res.json(data);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to update task.'
    });
  }
};

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
const deleteTask = async (req, res) => {
  try {
    const userId = req.user.id;
    const taskId = req.params.id;
    const token = req.headers.authorization?.split(' ')[1];

    // Create a Supabase client with user's JWT token to pass RLS
    const userSupabase = createUserClient(token);

    // Check if task exists and belongs to user
    const { data: existingTask, error: fetchError } = await userSupabase
      .from('tasks')
      .select('id')
      .eq('id', taskId)
      .eq('user_id', userId)
      .single();

    if (fetchError || !existingTask) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Task not found or you do not have permission to delete it.'
      });
    }

    // Delete task
    const { error } = await userSupabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting task:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message || 'Failed to delete task.'
      });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to delete task.'
    });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
