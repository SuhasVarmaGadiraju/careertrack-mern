import { Search, X } from 'lucide-react';

export function SearchInput({
  id = 'search-input',
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
  ariaLabel = 'Search',
}) {
  return (
    <div className="search-input-wrap">
      <Search size={16} className="search-icon" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="form-control search-input"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={onClear}
          aria-label="Clear search"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
