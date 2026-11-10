export function AmbientSurface({ className = "" }: { className?: string }) {
  return (
    <div className={`ambient-surface ${className}`} aria-hidden="true">
      <div className="ambient-wash ambient-wash-cyan" />
      <div className="ambient-wash ambient-wash-rose" />
      <div className="ambient-streak" />
      <div className="ambient-contours" />
      <div className="ambient-membrane" />
      <div className="ambient-grain" />
    </div>
  );
}
