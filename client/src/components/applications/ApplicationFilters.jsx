import { RotateCcw } from 'lucide-react';
import { APPLICATION_STATUSES, JOB_TYPES, SORT_OPTIONS } from '../../utils/constants.js';
import { SearchInput } from '../ui/SearchInput.jsx';
import { Select } from '../ui/Select.jsx';
import { Button } from '../ui/Button.jsx';

export function ApplicationFilters({
  search,
  status,
  jobType,
  sort,
  onSearchChange,
  onStatusChange,
  onJobTypeChange,
  onSortChange,
  onClear,
}) {
  const hasActiveFilters = Boolean(search || status || jobType || sort !== 'newest');

  return (
    <div className="toolbar" role="search" aria-label="Filter applications">
      <SearchInput
        id="applications-search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        onClear={() => onSearchChange('')}
        placeholder="Search by company or job role..."
        ariaLabel="Search applications by company or job role"
      />

      <Select
        id="filter-status"
        aria-label="Filter by status"
        value={status}
        placeholder="All Statuses"
        options={APPLICATION_STATUSES}
        onChange={(e) => onStatusChange(e.target.value)}
      />

      <Select
        id="filter-job-type"
        aria-label="Filter by job type"
        value={jobType}
        placeholder="All Job Types"
        options={JOB_TYPES}
        onChange={(e) => onJobTypeChange(e.target.value)}
      />

      <Select
        id="sort-order"
        aria-label="Sort applications"
        value={sort}
        options={SORT_OPTIONS}
        onChange={(e) => onSortChange(e.target.value)}
      />

      {hasActiveFilters && (
        <Button variant="secondary" onClick={onClear}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>Clear</span>
        </Button>
      )}
    </div>
  );
}
