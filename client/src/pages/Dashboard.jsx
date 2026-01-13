import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { supabase } from '../App';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Task Card Component
const TaskCard = ({ task, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-move mb-3"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900 text-sm flex-1">{task.title}</h3>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          className="ml-2 text-red-500 hover:text-red-700 text-sm font-medium"
        >
          ×
        </button>
      </div>
      {task.description && (
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between mt-3">
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            task.status === 'completed'
              ? 'bg-green-100 text-green-800'
              : task.status === 'in-progress'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-yellow-100 text-yellow-800'
          }`}
        >
          {task.status === 'in-progress' ? 'In Progress' : task.status}
        </span>
        {task.due_date && (
          <span className="text-xs text-gray-500">
            Due: {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
};

// Kanban Column Component
const KanbanColumn = ({ id, title, tasks, onDelete, status }) => {
  const sortableTasks = tasks.map((task) => task.id);
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
  });

  return (
    <div 
      ref={setNodeRef}
      className={`flex-1 min-w-[280px] bg-gray-50 rounded-lg p-4 h-full transition-colors ${
        isOver ? 'bg-blue-50 border-2 border-blue-300' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-700 text-lg">{title}</h2>
        <span className="bg-gray-200 text-gray-700 text-xs font-medium px-2 py-1 rounded-full">
          {tasks.length}
        </span>
      </div>
      <SortableContext items={sortableTasks} strategy={verticalListSortingStrategy}>
        <div className="space-y-3 min-h-[200px]">
          {tasks.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-8 border-2 border-dashed border-gray-300 rounded-lg">
              Drop tasks here
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard key={task.id} task={task} onDelete={onDelete} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeId, setActiveId] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Get session and fetch tasks
  useEffect(() => {
    const getSessionAndTasks = async () => {
      try {
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error || !currentSession) {
          navigate('/login');
          return;
        }

        setSession(currentSession);
        await fetchTasks(currentSession);
      } catch (error) {
        console.error('Error:', error);
        navigate('/login');
      }
    };

    getSessionAndTasks();
  }, [navigate]);

  // Fetch tasks when filter changes
  useEffect(() => {
    if (session) {
      fetchTasks(session);
    }
  }, [filterStatus, session]);

  // Fetch tasks from API
  const fetchTasks = async (currentSession) => {
    try {
      setLoading(true);
      const token = currentSession?.access_token || session?.access_token;
      
      if (!token) {
        navigate('/login');
        return;
      }

      // Build query string
      const queryParam = filterStatus !== 'all' ? `?status=${filterStatus}` : '';
      
      const response = await axios.get(`/api/tasks${queryParam}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      setTasks(response.data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle drag end
  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) {
      return;
    }

    const activeTask = tasks.find((task) => task.id === active.id);
    if (!activeTask) return;

    // Determine new status based on drop zone
    let newStatus = activeTask.status;
    
    // Check if dropped on a column
    if (over.id === 'column-pending') {
      newStatus = 'pending';
    } else if (over.id === 'column-in-progress') {
      newStatus = 'in-progress';
    } else if (over.id === 'column-completed') {
      newStatus = 'completed';
    } else {
      // Dropped on another task - find which column that task is in
      const overTask = tasks.find((task) => task.id === over.id);
      if (overTask) {
        newStatus = overTask.status;
      } else {
        // If we can't determine the status, don't update
        return;
      }
    }

    // If status hasn't changed, do nothing
    if (newStatus === activeTask.status) {
      return;
    }

    // Optimistic update
    setUpdatingTaskId(activeTask.id);
    const updatedTasks = tasks.map((task) =>
      task.id === activeTask.id ? { ...task, status: newStatus } : task
    );
    setTasks(updatedTasks);

    // Update task status via API
    try {
      const token = session?.access_token;
      if (!token) {
        navigate('/login');
        return;
      }

      await axios.put(
        `/api/tasks/${activeTask.id}`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (error) {
      console.error('Error updating task:', error);
      // Revert optimistic update on error
      setTasks(tasks);
      alert('Failed to update task status. Please try again.');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Handle delete task
  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const token = session?.access_token;
      if (!token) {
        navigate('/login');
        return;
      }

      // Optimistic update
      const updatedTasks = tasks.filter((task) => task.id !== taskId);
      setTasks(updatedTasks);

      await axios.delete(`/api/tasks/${taskId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.error('Error deleting task:', error);
      // Revert optimistic update on error
      await fetchTasks(session);
      alert('Failed to delete task. Please try again.');
    }
  };

  // Group tasks by status
  const pendingTasks = tasks.filter((task) => task.status === 'pending');
  const inProgressTasks = tasks.filter((task) => task.status === 'in-progress');
  const completedTasks = tasks.filter((task) => task.status === 'completed');

  // Get active task for drag overlay
  const activeTask = activeId ? tasks.find((task) => task.id === activeId) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Task Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">Manage your tasks with drag and drop</p>
          </div>
          
          {/* Filter Dropdown */}
          <div className="mt-4 sm:mt-0">
            <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Status:
            </label>
            <select
              id="status-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Kanban Board */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(event) => setActiveId(event.active.id)}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pending Column */}
            <KanbanColumn
              id="pending"
              title="Pending"
              status="pending"
              tasks={filterStatus === 'all' || filterStatus === 'pending' ? pendingTasks : []}
              onDelete={handleDelete}
            />

            {/* In Progress Column */}
            <KanbanColumn
              id="in-progress"
              title="In Progress"
              status="in-progress"
              tasks={filterStatus === 'all' || filterStatus === 'in-progress' ? inProgressTasks : []}
              onDelete={handleDelete}
            />

            {/* Completed Column */}
            <KanbanColumn
              id="completed"
              title="Completed"
              status="completed"
              tasks={filterStatus === 'all' || filterStatus === 'completed' ? completedTasks : []}
              onDelete={handleDelete}
            />
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeTask ? (
              <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 w-64">
                <h3 className="font-semibold text-gray-900 text-sm mb-2">{activeTask.title}</h3>
                {activeTask.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{activeTask.description}</p>
                )}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Loading indicator for task update */}
        {updatingTaskId && (
          <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-md shadow-lg">
            Updating task...
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
