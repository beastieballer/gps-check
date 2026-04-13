export default function Card({ title, subtitle, children, className = '' }) {
  return (
    <div className={`bg-surface rounded-2xl p-4 border border-border ${className}`}>
      {title && (
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-text">{title}</h3>
          {subtitle && <p className="text-xs text-text-dim mt-0.5">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}
