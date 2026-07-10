interface WaveAnimationProps {
  active: boolean;
  color?: string;
}

export function WaveAnimation({ active, color = 'bg-blue-500' }: WaveAnimationProps) {
  return (
    <div className="flex h-16 items-end justify-center gap-1">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className={`w-1.5 rounded-full ${color} ${active ? 'animate-pulse' : 'opacity-30'}`}
          style={{
            height: active ? `${20 + (i % 4) * 12}px` : '8px',
            animationDelay: `${i * 0.08}s`,
            animationDuration: '0.6s',
          }}
        />
      ))}
    </div>
  );
}
