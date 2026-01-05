import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, Calendar, Clock, AlertTriangle, ListTodo, Settings, Moon, Sun, List, LogOut } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { TaskList } from '../components/TaskList';
import { CalendarView } from '../components/CalendarView';
import { TaskModal } from '../components/TaskModal';
import { TaskFilters } from '../components/TaskFilters';
import { taskService } from '../services/task.service';
import { useTaskStore } from '../store/task.store';
import { useThemeStore } from '../store/theme.store';
import { useAuthStore } from '../store/auth.store';
import { CreateTaskDto, DashboardStats, Course, Task } from '../types/task';
import toast from 'react-hot-toast';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { tasks, filters, setTasks, addTask, setFilters } = useTaskStore();
  const { isDarkMode, toggleDarkMode } = useThemeStore();
  const { clearAuth } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    dueToday: 0,
    dueThisWeek: 0,
    overdue: 0,
    total: 0,
  });
  const [courses, setCourses] = useState<Course[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [tasksData, statsData] = await Promise.all([
        taskService.getTasks(filters),
        taskService.getDashboardStats(),
      ]);

      setTasks(tasksData);
      setStats(statsData);

      // Extract unique courses that are enabled
      const uniqueCourses = tasksData
        .filter((task) => task.course)
        .map((task) => task.course!)
        .filter(
          (course, index, self) =>
            self.findIndex((c) => c.id === course.id) === index
        )
        .filter((course) => course.isEnabled !== false); // Only show enabled courses
      setCourses(uniqueCourses);
    } catch (error) {
      toast.error('Failed to load tasks');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (taskData: CreateTaskDto) => {
    try {
      const newTask = await taskService.createTask(taskData);
      addTask(newTask);
      toast.success('Task created successfully');
      loadData(); // Refresh stats
    } catch (error) {
      toast.error('Failed to create task');
      console.error(error);
    }
  };

  const handleSyncCanvas = async () => {
    try {
      setIsSyncing(true);
      const result = await taskService.syncCanvasTasks();
      toast.success(`Synced ${result.synced} tasks from Canvas`);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to sync Canvas tasks');
      console.error(error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus as any });
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus as any } : t));
      toast.success('Status updated');
      loadData(); // Reload to update stats
    } catch (error) {
      toast.error('Failed to update status');
      console.error(error);
    }
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };
const handleLogout = () => {
    clearAuth();
    navigate('/login');
    toast.success('Logged out successfully');
  };

  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                HayStudyante
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                School Task Manager
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={toggleDarkMode}
                className="btn-secondary flex items-center gap-2"
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={() => setViewMode(viewMode === 'list' ? 'calendar' : 'list')}
                className="btn-secondary flex items-center gap-2"
                title={viewMode === 'list' ? 'Switch to Calendar View' : 'Switch to List View'}
              >
                {viewMode === 'list' ? (
                  <>
                    <Calendar className="w-4 h-4" />
                    Calendar
                  </>
                ) : (
                  <>
                    <List className="w-4 h-4" />
                    List
                  </>
                )}
              </button>
              <button
                onClick={() => navigate('/settings')}
                className="btn-secondary flex items-center gap-2"
              >
                <Settings className="w-4 h-4" />
                Settings
              </button>
              <button
                onClick={handleSyncCanvas}
                disabled={isSyncing}
                className="btn-secondary flex items-center gap-2"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
                />
                Sync Canvas
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
              <button
                onClick={handleLogout}
                className="btn-secondary flex items-center gap-2"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Due Today"
            value={stats.dueToday}
            color="blue"
            icon={<Clock />}
          />
          <StatCard
            title="Due This Week"
            value={stats.dueThisWeek}
            color="yellow"
            icon={<Calendar />}
          />
          <StatCard
            title="Overdue"
            value={stats.overdue}
            color="red"
            icon={<AlertTriangle />}
          />
          <StatCard
            title="Total Tasks"
            value={stats.total}
            color="green"
            icon={<ListTodo />}
          />
        </div>

        {/* Filters */}
        <div className="mb-6">
          <TaskFilters
            filters={filters}
            onFilterChange={setFilters}
            courses={courses}
          />
        </div>

        {/* Tasks List or Calendar */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            {viewMode === 'list' ? `All Tasks (${tasks.length})` : 'Calendar View'}
          </h2>

          {isLoading ? (
            <div className="card text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading tasks...</p>
            </div>
          ) : tasks.length === 0 ? (
            <div className="card text-center py-12">
              <ListTodo className="w-16 h-16 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No tasks found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create a task or sync from Canvas to get started
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="btn-primary"
                >
                  Create Task
                </button>
                <button onClick={handleSyncCanvas} className="btn-secondary">
                  Sync Canvas
                </button>
              </div>
            </div>
          ) : viewMode === 'list' ? (
            <TaskList tasks={tasks} onStatusChange={handleStatusChange} />
          ) : (
            <CalendarView tasks={tasks} onTaskClick={handleTaskClick} />
          )}
        </div>
      </main>

      {/* Modals */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
        courses={courses}
      />

      {/* Task Detail Modal for Calendar */}
      {selectedTask && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {selectedTask.title}
                  </h2>
                  <div className="flex gap-2 mb-3">
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                      selectedTask.status === 'SUBMITTED'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : selectedTask.status === 'IN_PROGRESS'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : selectedTask.status === 'OVERDUE'
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                    }`}>
                      {selectedTask.status.replace('_', ' ')}
                    </span>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                      selectedTask.source === 'CANVAS'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'
                    }`}>
                      {selectedTask.source}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                {selectedTask.course && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course</h3>
                    <p className="text-gray-900 dark:text-white">{selectedTask.course.name}</p>
                    {selectedTask.course.code && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">{selectedTask.course.code}</p>
                    )}
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Due Date</h3>
                  <p className="text-gray-900 dark:text-white">
                    {new Date(selectedTask.dueDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                {selectedTask.description && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</h3>
                    <div
                      className="text-gray-900 dark:text-white prose dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: selectedTask.description }}
                    />
                  </div>
                )}

                {selectedTask.points !== null && selectedTask.points !== undefined && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Points</h3>
                    <p className="text-gray-900 dark:text-white">{selectedTask.points}</p>
                  </div>
                )}

                {selectedTask.notes && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</h3>
                    <p className="text-gray-900 dark:text-white">{selectedTask.notes}</p>
                  </div>
                )}

                {selectedTask.canvasUrl && (
                  <div>
                    <a
                      href={selectedTask.canvasUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-block"
                    >
                      Open in Canvas
                    </a>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Update Status</h3>
                  <select
                    value={selectedTask.status}
                    onChange={(e) => {
                      handleStatusChange(selectedTask.id, e.target.value);
                      setSelectedTask({ ...selectedTask, status: e.target.value as any });
                    }}
                    className="input-field"
                  >
                    <option value="NOT_STARTED">Not Started</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="SUBMITTED">Submitted</option>
                    <option value="OVERDUE">Overdue</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
