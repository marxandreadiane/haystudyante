import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Key, BookOpen, Trash2, User, Shield, Info } from 'lucide-react';
import { useAuthStore } from '../store/auth.store';
import { taskService } from '../services/task.service';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

interface Course {
  id: string;
  name: string;
  code: string | null;
  isEnabled: boolean;
}

export const Settings = () => {
  const navigate = useNavigate();
  const { token, user } = useAuthStore();
  const [canvasToken, setCanvasToken] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCourses, setIsLoadingCourses] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const handleToggleCourse = async (courseId: string, isEnabled: boolean) => {
    try {
      await axios.patch(
        `${API_URL}/courses/${courseId}/enabled`,
        { isEnabled },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      setCourses(courses.map(c => 
        c.id === courseId ? { ...c, isEnabled } : c
      ));
      toast.success(isEnabled ? 'Course enabled' : 'Course disabled');
    } catch (error) {
      console.error('Failed to update course:', error);
      toast.error('Failed to update course');
    }
  };

  const handleSaveToken = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!canvasToken.trim()) {
      toast.error('Please enter a Canvas API token');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(
        `${API_URL}/auth/canvas-token`,
        { canvasToken },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      toast.success('Canvas token saved successfully!');
      setCanvasToken('');
      loadCourses(); // Reload courses after saving token
    } catch (error) {
      console.error('Failed to save Canvas token:', error);
      toast.error('Failed to save Canvas token');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCanvasTasks = async () => {
    if (!confirm('Are you sure you want to delete all Canvas-synced tasks? This cannot be undone.')) {
      return;
    }

    try {
      const result = await taskService.clearCanvasTasks();
      toast.success(`Deleted ${result.deleted} Canvas tasks successfully!`);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to clear Canvas tasks');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-xl"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white">Settings</h1>
              <p className="text-blue-100 mt-1">Manage your account and preferences</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-4">
        <div className="space-y-6">
          {/* Account Section */}
          <div className="card">
            <div className="card-header">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="card-title">Account Information</h2>
                <p className="text-sm text-gray-500">Your personal details</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Full Name</label>
                <p className="text-lg font-semibold text-gray-900 mt-1">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email Address</label>
                <p className="text-lg font-semibold text-gray-900 mt-1">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Canvas Integration Section */}
          <div className="card">
            <div className="card-header">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                <Key className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="card-title">Canvas LMS Integration</h2>
                <p className="text-sm text-gray-500">Connect your Canvas account</p>
              </div>
            </div>
            
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-900">
                  Connect your Canvas LMS account to automatically sync assignments and tasks to your dashboard.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveToken} className="space-y-4">
              <div>
                <label htmlFor="canvasToken" className="block text-sm font-semibold text-gray-700 mb-2">
                  Canvas API Token
                </label>
                <input
                  id="canvasToken"
                  type="password"
                  value={canvasToken}
                  onChange={(e) => setCanvasToken(e.target.value)}
                  className="input"
                  placeholder="Paste your Canvas API token here"
                />
                <details className="mt-3">
                  <summary className="text-sm font-medium text-gray-700 cursor-pointer hover:text-blue-600">
                    How to get your Canvas API token
                  </summary>
                  <ol className="mt-2 text-sm text-gray-600 list-decimal list-inside space-y-1 ml-2">
                    <li>Go to your Canvas Account Settings</li>
                    <li>Scroll to "Approved Integrations"</li>
                    <li>Click "+ New Access Token"</li>
                    <li>Give it a purpose (e.g., "HayStudyante")</li>
                    <li>Copy the generated token and paste it above</li>
                  </ol>
                </details>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {isLoading ? 'Saving...' : 'Save Token'}
                </button>
                <button
                  type="button"
                  onClick={() => setCanvasToken('')}
                  className="btn-secondary"
                >
                  Clear
                </button>
              </div>
            </form>
          </div>

          {/* Course Selection Section */}
          {courses.length > 0 && (
            <div className="card">
              <div className="card-header">
                <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="card-title">Course Sync Settings</h2>
                  <p className="text-sm text-gray-500">Choose which courses to sync</p>
                </div>
              </div>
              
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-green-900">
                    Select which courses to sync from Canvas. Only enabled courses will have their assignments synced.
                  </p>
                </div>
              </div>

              {isLoadingCourses ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-500 mt-2">Loading courses...</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {courses.map((course) => (
                    <label
                      key={course.id}
                      className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border-2 border-gray-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={course.isEnabled}
                        onChange={(e) => handleToggleCourse(course.id, e.target.checked)}
                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer"
                      />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {course.name}
                        </div>
                        {course.code && (
                          <div className="text-sm text-gray-500">{course.code}</div>
                        )}
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        course.isEnabled 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {course.isEnabled ? 'Enabled' : 'Disabled'}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Data Management Section */}
          <div className="card border-2 border-red-200">
            <div className="card-header">
              <div className="p-3 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="card-title text-red-900">Data Management</h2>
                <p className="text-sm text-red-600">Manage your synced data</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-900">
                    <strong>Warning:</strong> Clearing Canvas tasks will permanently delete all synced assignments. Manual tasks will not be affected.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white border-2 border-gray-200 rounded-xl">
                <div>
                  <h3 className="font-semibold text-gray-900">Clear Canvas Tasks</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Remove all tasks synced from Canvas LMS
                  </p>
                </div>
                <button
                  onClick={handleClearCanvasTasks}
                  className="btn-danger flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
