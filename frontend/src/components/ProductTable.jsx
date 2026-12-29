import { formatUsd } from '../utils/format.js';

const CATEGORY_BADGE_CLASSES = {
  TOOLS: 'text-bg-primary',
  OFFICE: 'text-bg-success',
  ELECTRONICS: 'text-bg-warning',
};

export default function ProductTable({ items }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle mb-0 product-table">
        <caption className="visually-hidden">Matching active products</caption>
        <thead className="table-light">
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Name</th>
            <th scope="col">Category</th>
            <th scope="col" className="text-end">
              Price (USD)
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((product) => (
            <tr key={product.id}>
              <td className="product-id text-nowrap">{product.id}</td>
              <td className="fw-medium">{product.name}</td>
              <td>
                <span
                  className={`badge rounded-pill category-badge ${
                    CATEGORY_BADGE_CLASSES[product.category] ?? 'text-bg-secondary'
                  }`}
                >
                  {product.category}
                </span>
              </td>
              <td className="text-end text-nowrap">{formatUsd(product.priceCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
