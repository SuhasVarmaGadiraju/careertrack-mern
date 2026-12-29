export function Select({
  id,
  label,
  options = [],
  placeholder,
  error,
  required = false,
  className = '',
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={`form-field ${className}`}>
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
          {required && (
            <span className="required-mark" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <select
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={value} value={value}>
              {optLabel}
            </option>
          );
        })}
      </select>
      {error && (
        <span id={errorId} className="form-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
