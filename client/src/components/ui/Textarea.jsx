export function Textarea({
  id,
  label,
  value = '',
  error,
  maxLength,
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
      <textarea
        id={id}
        value={value}
        required={required}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        {...props}
      />
      <div className="form-helper-row">
        {error ? (
          <span id={errorId} className="form-error" role="alert">
            {error}
          </span>
        ) : (
          <span />
        )}
        {maxLength && (
          <span className="form-hint">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
