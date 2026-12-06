import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listOrders } from '../../../api/customers.js';
import { formatDate, formatMoney, formatStatus, statusTone } from '../components/format.js';

const PAGE_SIZE = 10;

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    orders: [],
    pagination: { page: 1, limit: PAGE_SIZE, total: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    listOrders({ page, limit: PAGE_SIZE })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const { orders, pagination } = data;
  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit));

  return (
    <>
      <p className="acc-eyebrow">My account</p>
      <h1 className="acc-title">My <em>orders.</em></h1>
      <p className="acc-subtitle">Track your orders and open any of them for details.</p>

      {error && <div className="acc-alert acc-alert-error">{error}</div>}
      {loading && <p className="acc-muted">Loading your orders...</p>}
      {!loading && !error && orders.length === 0 && (
        <p className="acc-muted">You have not placed any orders yet.</p>
      )}

      {orders.length > 0 && (
        <div className="acc-table-wrap">
          <table className="acc-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Status</th>
                <th>Items</th>
                <th className="acc-num">Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td data-label="Order"><strong>{o.order_number}</strong></td>
                  <td data-label="Date">{formatDate(o.placed_at)}</td>
                  <td data-label="Status">
                    <span className={`acc-status acc-status-${statusTone(o.status)}`}>
                      {formatStatus(o.status)}
                    </span>
                  </td>
                  <td data-label="Items">{o.item_count}</td>
                  <td data-label="Total" className="acc-num">{formatMoney(o.total, o.currency)}</td>
                  <td>
                    <Link className="acc-link-btn" to={`/account/orders/${o.id}`}>View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.total > pagination.limit && (
        <div className="acc-pager">
          <button className="acc-btn acc-btn-inline acc-btn-ghost" disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button className="acc-btn acc-btn-inline acc-btn-ghost" disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </>
  );
}
