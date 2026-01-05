import { TaskStatus } from '../types/task';

interface StatusBadgeProps {
  status: TaskStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const statusConfig = {
    NOT_STARTED: { label: 'Not Started', className: 'badge-gray' },
    IN_PROGRESS: { label: 'In Progress', className: 'badge-info' },
    SUBMITTED: { label: 'Submitted', className: 'badge-success' },
    OVERDUE: { label: 'Overdue', className: 'badge-danger' },
  };

  const config = statusConfig[status];

  return <span className={`badge ${config.className}`}>{config.label}</span>;
};
