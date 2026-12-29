export function SkeletonLoader({ rows = 4, height = 20 }) {
  return (
    <div className="card-body" aria-busy="true" aria-label="Loading content">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="skeleton-block"
            style={{ height: `${height}px`, width: index === rows - 1 ? '70%' : '100%' }}
          />
        ))}
      </div>
    </div>
  );
}
