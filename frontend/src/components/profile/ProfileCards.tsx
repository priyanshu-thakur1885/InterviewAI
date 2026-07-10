import { cn } from '@/utils/cn';

interface TagListProps {
  items: string[];
  variant?: 'default' | 'success' | 'warning' | 'danger';
  emptyMessage?: string;
}

const variantStyles = {
  default: 'bg-blue-50 text-blue-700',
  success: 'bg-green-50 text-green-700',
  warning: 'bg-yellow-50 text-yellow-700',
  danger: 'bg-red-50 text-red-700',
};

export function TagList({ items, variant = 'default', emptyMessage }: TagListProps) {
  if (items.length === 0) {
    return emptyMessage ? (
      <p className="text-sm text-gray-500">{emptyMessage}</p>
    ) : null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className={cn('rounded-full px-3 py-1 text-xs font-medium', variantStyles[variant])}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

interface ScoreBarProps {
  label: string;
  score: number;
}

export function ScoreBar({ label, score }: ScoreBarProps) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{Math.round(score)}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-blue-600 transition-all"
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
    </div>
  );
}

interface ProgressRingProps {
  percent: number;
  size?: number;
  label?: string;
}

export function ProgressRing({ percent, size = 120, label }: ProgressRingProps) {
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#2563eb"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-2xl font-bold" style={{ marginTop: size / 2 - 16 }}>
        {Math.round(percent)}%
      </span>
      {label && <span className="mt-2 text-sm text-gray-500">{label}</span>}
    </div>
  );
}
