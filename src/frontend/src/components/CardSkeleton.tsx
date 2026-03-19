export default function CardSkeleton({
  className = "",
}: { className?: string }) {
  return (
    <div className={`card-surface p-6 ${className}`}>
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-white/5 rounded w-1/3" />
        <div className="h-16 bg-white/5 rounded" />
        <div className="h-4 bg-white/5 rounded w-2/3" />
        <div className="h-4 bg-white/5 rounded w-1/2" />
      </div>
    </div>
  );
}
