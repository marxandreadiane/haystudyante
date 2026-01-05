import { TaskFilters as TaskFiltersType, TaskStatus, TaskSource } from '../types/task';
import { X } from 'lucide-react';

interface TaskFiltersProps {
  filters: TaskFiltersType;
  onFilterChange: (filters: TaskFiltersType) => void;
  courses: Array<{ id: string; name: string }>;
}

export const TaskFilters = ({
  filters,
  onFilterChange,
  courses,
}: TaskFiltersProps) => {
  const hasActiveFilters = Object.values(filters).some((v) => v);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Filters</h3>
        {hasActiveFilters && (
          <button
            onClick={() => onFilterChange({})}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 font-medium"
          >
            <X className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Course
          </label>
          <select
            value={filters.courseId || ''}
            onChange={(e) =>
              onFilterChange({ ...filters, courseId: e.target.value || undefined })
            }
            className="input-field"
          >
            <option value="">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Status
          </label>
          <select
            value={filters.status || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                status: e.target.value as TaskStatus | undefined,
              })
            }
            className="input-field"
          >
            <option value="">All Statuses</option>
            <option value="NOT_STARTED">Not Started</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Source
          </label>
          <select
            value={filters.source || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                source: e.target.value as TaskSource | undefined,
              })
            }
            className="input-field"
          >
            <option value="">All Sources</option>
            <option value="CANVAS">Canvas</option>
            <option value="MANUAL">Manual</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={filters.startDate || ''}
            onChange={(e) =>
              onFilterChange({ ...filters, startDate: e.target.value || undefined })
            }
            className="input-field"
            placeholder="Start date"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            End Date
          </label>
          <input
            type="date"
            value={filters.endDate || ''}
            onChange={(e) =>
              onFilterChange({ ...filters, endDate: e.target.value || undefined })
            }
            className="input-field"
            placeholder="End date"
          />
        </div>
      </div>
    </div>
  );
};
