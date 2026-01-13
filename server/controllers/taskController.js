const Task = require('../models/Task');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;

    // Validation
    if (!title) {
      return res.status(400).json({ message: 'Please provide a task title' });
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      status: status || 'pending',
      dueDate,
      userId: req.user._id,
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all tasks for logged-in user
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    // Build query object
    const query = { userId: req.user._id };

    // If status filter is provided, add it to query
    if (req.query.status) {
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (validStatuses.includes(req.query.status)) {
        query.status = req.query.status;
      } else {
        return res.status(400).json({ 
          message: 'Invalid status. Must be one of: pending, in-progress, completed' 
        });
      }
    }

    // Fetch tasks
    const tasks = await Task.find(query).sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, dueDate } = req.body;

    // Find task and check ownership
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if task belongs to the user
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Update fields if provided
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) {
      const validStatuses = ['pending', 'in-progress', 'completed'];
      if (validStatuses.includes(status)) {
        task.status = status;
      } else {
        return res.status(400).json({ 
          message: 'Invalid status. Must be one of: pending, in-progress, completed' 
        });
      }
    }
    if (dueDate !== undefined) task.dueDate = dueDate;

    // Save updated task
    const updatedTask = await task.save();

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Find task and check ownership
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if task belongs to the user
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    // Delete task
    await Task.findByIdAndDelete(id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};
