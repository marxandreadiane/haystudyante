import { Task } from '../types/task';
import { StatusBadge } from './StatusBadge';
import { SourceBadge } from './SourceBadge';
import { format } from 'date-fns';
import { Calendar, BookOpen, AlertCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export const TaskCard = ({ task, onClick }: TaskCardProps) => {
  const isOverdue = task.status === 'OVERDUE';
  const dueDate = new Date(task.dueDate);

  return (
    <div
      onClick={onClick}
      className={`card cursor-pointer hover:shadow-md transition-shadow ${
        isOverdue ? 'border-l-4 border-l-red-500' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-lg text-gray-900 mb-1">
            {task.title}
          </h3>
          {task.course && (
            <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
              <BookOpen className="w-4 h-4" />
              <span>{task.course.name}</span>
            </div>
          )}
        </div>
        <StatusBadge status={task.status} />
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1 text-gray-600">
          <Calendar className="w-4 h-4" />
          <span>{format(dueDate, 'MMM dd, yyyy')}</span>
          {isOverdue && (
            <span className="flex items-center gap-1 text-red-600 ml-2">
              <AlertCircle className="w-4 h-4" />
              Overdue
            </span>
          )}
        </div>
        <SourceBadge source={task.source} />
      </div>

      {task.notes && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-500 italic line-clamp-2">
            Note: {task.notes}
          </p>
        </div>
      )}

      {task.points && (
        <div className="mt-2">
          <span className="text-xs text-gray-500">{task.points} points</span>
        </div>
      )}
    </div>
  );
};
