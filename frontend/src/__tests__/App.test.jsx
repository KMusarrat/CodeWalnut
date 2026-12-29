import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

function jsonResponse(body, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('SearchHub catalog page', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('loads products on mount and formats prices in USD', async () => {
    global.fetch.mockImplementationOnce(() =>
      jsonResponse({
        items: [
          { id: 'FIX-001', name: 'Alpha Drill', category: 'TOOLS', priceCents: 10000 },
          { id: 'FIX-002', name: 'Alpha Drill', category: 'TOOLS', priceCents: 12000 },
        ],
        page: 0,
        size: 20,
        total: 2,
        totalPages: 1,
      })
    );

    render(<App />);

    expect(await screen.findByText('FIX-001')).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();
    expect(screen.getByText('$120.00')).toBeInTheDocument();
    expect(screen.getByText('2 active products found')).toBeInTheDocument();
  });

  it('debounces rapid typing and sends only the final query', async () => {
    vi.useFakeTimers();

    global.fetch.mockImplementation(() =>
      jsonResponse({
        items: [],
        page: 0,
        size: 20,
        total: 0,
        totalPages: 0,
      })
    );

    render(<App />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);

    const input = screen.getByLabelText('Product name prefix');
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.change(input, { target: { value: 'al' } });
    fireEvent.change(input, { target: { value: 'alpha' } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch.mock.calls[1][0]).toBe('/api/products/search?q=alpha&page=0&size=20');
  });

  it('resets page to zero when category changes', async () => {
    global.fetch
      .mockImplementationOnce(() =>
        jsonResponse({
          items: [{ id: 'FIX-001', name: 'Alpha Drill', category: 'TOOLS', priceCents: 10000 }],
          page: 0,
          size: 20,
          total: 40,
          totalPages: 2,
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          items: [{ id: 'ITEM-00021', name: 'Item 00021', category: 'TOOLS', priceCents: 1500 }],
          page: 1,
          size: 20,
          total: 40,
          totalPages: 2,
        })
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          items: [{ id: 'FIX-007', name: 'Alpha Notebook', category: 'OFFICE', priceCents: 1450 }],
          page: 0,
          size: 20,
          total: 1,
          totalPages: 1,
        })
      );

    render(<App />);
    await screen.findByText('FIX-001');

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await screen.findByText('ITEM-00021');
    expect(global.fetch.mock.calls[1][0]).toBe('/api/products/search?page=1&size=20');

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'OFFICE' } });
    await screen.findByText('FIX-007');
    expect(global.fetch.mock.calls[2][0]).toBe('/api/products/search?category=OFFICE&page=0&size=20');
  });

  it('ignores stale responses that resolve after a newer request', async () => {
    const staleDeferred = createDeferred();
    const freshDeferred = createDeferred();

    global.fetch
      .mockImplementationOnce(() =>
        jsonResponse({
          items: [],
          page: 0,
          size: 20,
          total: 0,
          totalPages: 0,
        })
      )
      .mockImplementationOnce(() => staleDeferred.promise)
      .mockImplementationOnce(() => freshDeferred.promise);

    render(<App />);
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    const categorySelect = screen.getByLabelText('Category');
    fireEvent.change(categorySelect, { target: { value: 'TOOLS' } });
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));

    fireEvent.change(categorySelect, { target: { value: 'OFFICE' } });
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(3));

    // Newer response arrives first
    await act(async () => {
      freshDeferred.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            items: [{ id: 'FIX-007', name: 'Alpha Notebook', category: 'OFFICE', priceCents: 1450 }],
            page: 0,
            size: 20,
            total: 1,
            totalPages: 1,
          }),
      });
    });
    expect(await screen.findByText('FIX-007')).toBeInTheDocument();

    // Older response resolves later — must be ignored
    await act(async () => {
      staleDeferred.resolve({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({
            items: [{ id: 'FIX-001', name: 'Alpha Drill', category: 'TOOLS', priceCents: 10000 }],
            page: 0,
            size: 20,
            total: 1,
            totalPages: 1,
          }),
      });
    });

    expect(screen.getByText('FIX-007')).toBeInTheDocument();
    expect(screen.queryByText('FIX-001')).not.toBeInTheDocument();
  });

  it('shows a visible error alert with retry when the API fails', async () => {
    global.fetch
      .mockImplementationOnce(() =>
        jsonResponse({ status: 400, error: 'Bad Request', message: 'Invalid query parameter' }, 400)
      )
      .mockImplementationOnce(() =>
        jsonResponse({
          items: [{ id: 'FIX-005', name: 'A+B Adapter', category: 'ELECTRONICS', priceCents: 2499 }],
          page: 0,
          size: 20,
          total: 1,
          totalPages: 1,
        })
      );

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid query parameter');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('FIX-005')).toBeInTheDocument();
    expect(screen.getByText('$24.99')).toBeInTheDocument();
  });
});
