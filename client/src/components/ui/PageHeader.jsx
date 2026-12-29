export function PageHeader({ title, count, subtitle, actions }) {
  return (
    <header className="page-header">
      <div>
        <div className="page-title-group">
          <h1 className="page-title">{title}</h1>
          {count !== undefined && <span className="page-count-pill">{count}</span>}
        </div>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}
