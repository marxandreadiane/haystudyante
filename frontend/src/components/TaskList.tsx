import { useState } from 'react';
import { Task } from '../types/task';
import { SourceBadge } from './SourceBadge';
import { format } from 'date-fns';
import { Calendar, BookOpen, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

interface TaskListProps {
  tasks: Task[];
  onStatusChange: (taskId: string, newStatus: string) => void;
}

export const TaskList = ({ tasks, onStatusChange }: TaskListProps) => {
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p>No tasks found</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Task
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Course
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Due Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Source
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                Points
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-800">
            {tasks.map((task) => {
              const isOverdue = task.status === 'OVERDUE';
              const dueDate = new Date(task.dueDate);
              const isExpanded = expandedTaskId === task.id;

              return (
                <>
                  <tr
                    key={task.id}
                    onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                    className={`cursor-pointer transition-colors ${
                      isOverdue 
                        ? 'bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/30' 
                        : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500 flex-shrink-0" />
                          )}
                          <span className="font-medium text-gray-900 dark:text-gray-100">
                            {task.title}
                          </span>
                          {task.canvasUrl && (
                            <a
                              href={task.canvasUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {task.course && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <BookOpen className="w-4 h-4" />
                          <span>{task.course.name}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span>{format(dueDate, 'MMM d, yyyy')}</span>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500">
                        {format(dueDate, 'h:mm a')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={task.status}
                        onChange={(e) => onStatusChange(task.id, e.target.value)}
                        className="text-sm border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="NOT_STARTED">Not Started</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="OVERDUE">Overdue</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <SourceBadge source={task.source} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {task.points !== null ? `${task.points} pts` : '-'}
                    </td>
                  </tr>
                  {isExpanded && (task.description || task.notes) && (
                    <tr 
                      key={`${task.id}-expanded`}
                      className={`${
                        isOverdue 
                          ? 'bg-red-50 dark:bg-red-950/20' 
                          : 'bg-gray-50 dark:bg-slate-800/50'
                      }`}
                    >
                      <td colSpan={6} className="px-6 py-4">
                        <div className="space-y-3">
                          {task.description && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</h4>
                              <div 
                                className="text-sm text-gray-600 dark:text-gray-400 prose dark:prose-invert max-w-none"
                                dangerouslySetInnerHTML={{ __html: task.description }}
                              />
                            </div>
                          )}
                          {task.notes && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Notes</h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">{task.notes}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
