import { useEffect, useRef, useState } from 'react';
import { searchProducts } from './api/productApi.js';
import SearchForm, { MAX_QUERY_LENGTH } from './components/SearchForm.jsx';
import ProductTable from './components/ProductTable.jsx';
import Pagination from './components/Pagination.jsx';
import { formatCount } from './utils/format.js';

const DEBOUNCE_MS = 300;

const INITIAL_RESULT = {
  items: [],
  page: 0,
  size: 20,
  total: 0,
  totalPages: 0,
};

export default function App() {
  const [queryInput, setQueryInput] = useState('');
  const [criteria, setCriteria] = useState({
    q: '',
    category: '',
    page: 0,
    size: 20,
  });
  const [reloadNonce, setReloadNonce] = useState(0);

  const [result, setResult] = useState(INITIAL_RESULT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const debounceTimerRef = useRef(null);
  const requestIdRef = useRef(0);

  const clearPendingDebounce = () => {
    if (debounceTimerRef.current !== null) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingDebounce();
    };
  }, []);

  const queryTooLong = queryInput.trim().length > MAX_QUERY_LENGTH;

  const handleQueryChange = (nextValue) => {
    setQueryInput(nextValue);
    clearPendingDebounce();

    const trimmed = nextValue.trim();
    if (trimmed.length > MAX_QUERY_LENGTH) {
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      setCriteria((prev) =>
        prev.q === trimmed && prev.page === 0
          ? prev
          : { ...prev, q: trimmed, page: 0 }
      );
    }, DEBOUNCE_MS);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    clearPendingDebounce();

    const trimmed = queryInput.trim();
    if (trimmed.length > MAX_QUERY_LENGTH) {
      return;
    }

    setError(null);
    if (criteria.q === trimmed && criteria.page === 0) {
      setReloadNonce((n) => n + 1);
      return;
    }
    setCriteria((prev) => ({ ...prev, q: trimmed, page: 0 }));
  };

  const handleCategoryChange = (nextCategory) => {
    setCriteria((prev) => ({
      ...prev,
      category: nextCategory,
      page: 0,
    }));
  };

  const handleSizeChange = (nextSize) => {
    setCriteria((prev) => ({
      ...prev,
      size: nextSize,
      page: 0,
    }));
  };

  const handlePageChange = (nextPage) => {
    setCriteria((prev) => ({
      ...prev,
      page: nextPage,
    }));
  };

  const handleClear = () => {
    clearPendingDebounce();
    setQueryInput('');
    setError(null);
    setCriteria((prev) => ({
      ...prev,
      q: '',
      category: '',
      page: 0,
    }));
  };

  const handleRetry = () => {
    setReloadNonce((n) => n + 1);
  };

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError(null);

    searchProducts(criteria, controller.signal)
      .then((data) => {
        if (requestIdRef.current !== requestId) {
          return;
        }
        setResult(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError' || requestIdRef.current !== requestId) {
          return;
        }
        setError(err.message || 'Unable to load products right now.');
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [criteria, reloadNonce]);

  return (
    <div className="container py-4 py-md-5 searchhub-shell">
      <header className="mb-4">
        <h1 className="h3 fw-bold mb-1">SearchHub Catalog</h1>
        <p className="text-muted mb-0">
          Fast literal prefix search over active inventory items with server-side filtering and pagination.
        </p>
      </header>

      <section className="card shadow-sm border-0 mb-4">
        <div className="card-body p-3 p-md-4">
          <SearchForm
            queryInput={queryInput}
            category={criteria.category}
            size={criteria.size}
            onQueryChange={handleQueryChange}
            onCategoryChange={handleCategoryChange}
            onSizeChange={handleSizeChange}
            onSubmit={handleSubmit}
            onClear={handleClear}
          />
        </div>
      </section>

      <section className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <span className="fw-semibold">Results</span>
          <span className="small text-muted" aria-live="polite">
            {loading
              ? 'Loading…'
              : `${formatCount(result.total)} active ${result.total === 1 ? 'product' : 'products'} found`}
          </span>
        </div>

        <div className="card-body p-0">
          {error && (
            <div className="p-3 p-md-4">
              <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-0" role="alert">
                <span>{error}</span>
                {!queryTooLong && (
                  <button type="button" className="btn btn-outline-danger btn-sm" onClick={handleRetry}>
                    Retry
                  </button>
                )}
              </div>
            </div>
          )}

          {!error && loading && result.items.length === 0 && (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Loading products…
            </div>
          )}

          {!error && !loading && result.items.length === 0 && (
            <div className="text-center py-5 px-3">
              <p className="fw-semibold mb-1">No matching products</p>
              <p className="text-muted small mb-0">
                Try a different name prefix or switch back to all categories.
              </p>
            </div>
          )}

          {!error && result.items.length > 0 && (
            <div className={loading ? 'opacity-50' : ''}>
              <ProductTable items={result.items} />
            </div>
          )}
        </div>

        <div className="card-footer bg-white py-3">
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            total={result.total}
            size={result.size}
            itemCount={result.items.length}
            loading={loading}
            onPageChange={handlePageChange}
          />
        </div>
      </section>
    </div>
  );
}
