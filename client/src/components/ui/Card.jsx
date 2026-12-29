export function Card({ children, className = '' }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function CardHeader({ children, className = '' }) {
  return <div className={`card-header ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h2 className={`card-title ${className}`}>{children}</h2>;
}

export function CardBody({ children, flush = false, className = '' }) {
  return (
    <div className={`${flush ? 'card-body-flush' : 'card-body'} ${className}`}>{children}</div>
  );
}
