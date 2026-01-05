import { TaskSource } from '../types/task';
import { Globe, UserRound } from 'lucide-react';

interface SourceBadgeProps {
  source: TaskSource;
}

export const SourceBadge = ({ source }: SourceBadgeProps) => {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-gray-600">
      {source === 'CANVAS' ? (
        <>
          <Globe className="w-3 h-3" />
          Canvas
        </>
      ) : (
        <>
          <UserRound className="w-3 h-3" />
          Manual
        </>
      )}
    </span>
  );
};
