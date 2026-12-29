export const CATEGORIES = ['TOOLS', 'OFFICE', 'ELECTRONICS'];
export const PAGE_SIZES = [10, 20, 50, 100];
export const MAX_QUERY_LENGTH = 80;

export default function SearchForm({
  queryInput,
  category,
  size,
  onQueryChange,
  onCategoryChange,
  onSizeChange,
  onSubmit,
  onClear,
}) {
  const trimmedLength = queryInput.trim().length;
  const isTooLong = trimmedLength > MAX_QUERY_LENGTH;
  const hasFilters = queryInput.length > 0 || category !== '';

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Product search form">
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-5">
          <label htmlFor="product-query" className="form-label fw-semibold">
            Product name prefix
          </label>
          <input
            id="product-query"
            type="search"
            className={`form-control${isTooLong ? ' is-invalid' : ''}`}
            placeholder="e.g. alpha, a+b, item 000"
            value={queryInput}
            onChange={(event) => onQueryChange(event.target.value)}
            aria-invalid={isTooLong}
            aria-describedby="product-query-help"
            autoComplete="off"
          />
          <div
            id="product-query-help"
            className={`form-text d-flex justify-content-between ${isTooLong ? 'text-danger' : ''}`}
          >
            <span>
              {isTooLong
                ? `Maximum ${MAX_QUERY_LENGTH} characters after trimming.`
                : 'Matches name start literally (regex characters are plain text).'}
            </span>
            <span className="ms-2 text-nowrap">
              {trimmedLength}/{MAX_QUERY_LENGTH}
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <label htmlFor="product-category" className="form-label fw-semibold">
            Category
          </label>
          <select
            id="product-category"
            className="form-select"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <div className="form-text">&nbsp;</div>
        </div>

        <div className="col-6 col-md-2">
          <label htmlFor="product-size" className="form-label fw-semibold">
            Page size
          </label>
          <select
            id="product-size"
            className="form-select"
            value={size}
            onChange={(event) => onSizeChange(Number(event.target.value))}
          >
            {PAGE_SIZES.map((option) => (
              <option key={option} value={option}>
                {option} / page
              </option>
            ))}
          </select>
          <div className="form-text">&nbsp;</div>
        </div>

        <div className="col-12 col-md-2 d-flex gap-2">
          <button
            type="submit"
            className="btn btn-primary flex-grow-1"
            disabled={isTooLong}
          >
            Search
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClear}
            disabled={!hasFilters}
            aria-label="Clear search filters"
          >
            Clear
          </button>
        </div>
      </div>
    </form>
  );
}
