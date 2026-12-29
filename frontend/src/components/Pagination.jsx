import { formatCount } from '../utils/format.js';

export default function Pagination({ page, totalPages, total, size, itemCount, loading, onPageChange }) {
  const canPrevious = page > 0 && !loading;
  const canNext = totalPages > 0 && page + 1 < totalPages && !loading;

  const start = itemCount === 0 ? 0 : page * size + 1;
  const end = itemCount === 0 ? 0 : page * size + itemCount;

  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
      <div className="text-muted small">
        {total === 0
          ? '0 matching products'
          : itemCount === 0
            ? `No items on page ${page + 1} (${formatCount(total)} total)`
            : `Showing ${formatCount(start)}–${formatCount(end)} of ${formatCount(total)}`}
      </div>

      <nav aria-label="Search results pagination">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={!canPrevious}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <span className="small text-nowrap px-1" aria-current="page">
            Page {totalPages === 0 ? 0 : page + 1} of {formatCount(totalPages)}
          </span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </nav>
    </div>
  );
}
