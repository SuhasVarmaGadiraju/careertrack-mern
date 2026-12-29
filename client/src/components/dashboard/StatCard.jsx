export function StatCard({ label, value, icon: Icon, tone = 'blue' }) {
  return (
    <div className="stat-card">
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
      {Icon && (
        <span className={`stat-icon stat-icon-${tone}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
    </div>
  );
}
