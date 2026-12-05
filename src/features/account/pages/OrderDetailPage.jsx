import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { cancelOrder, getOrder } from '../../../api/customers.js';
import { fieldErrorsFrom } from '../components/formErrors.js';
import { formatDate, formatMoney, formatStatus, statusTone } from '../components/format.js';
import ReturnHelp from '../components/ReturnHelp.jsx';

const CANCELLABLE = ['pending_payment', 'paid', 'processing'];

function Status({ value }) {
  return <span className={`acc-status acc-status-${statusTone(value)}`}>{formatStatus(value)}</span>;
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [showCancel, setShowCancel] = useState(false);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      setDetail(await getOrder(id));
    } catch (err) {
      setError(err.status === 404 ? 'We could not find this order.' : err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  async function submitCancel(e) {
    e.preventDefault();
    setCancelError('');
    setCancelling(true);
    try {
      await cancelOrder(id, reason.trim());
      setShowCancel(false);
      setReason('');
      setMessage('Your cancellation request has been sent. We will review it shortly.');
      await load();
    } catch (err) {
      if (err.status === 422) {
        setCancelError(fieldErrorsFrom(err).reason || 'Please check your reason.');
      } else {
        setCancelError(err.message);
      }
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <p className="acc-muted">Loading order...</p>;
  if (error) {
    return (
      <>
        <div className="acc-alert acc-alert-error">{error}</div>
        <Link className="acc-link-btn" to="/account/orders">Back to my orders</Link>
      </>
    );
  }

  const { order, items, payments, cancellations } = detail;
  const hasPendingCancellation = cancellations.some((c) => c.status === 'pending');
  const canCancel = CANCELLABLE.includes(order.status) && !hasPendingCancellation;
  const money = (v) => formatMoney(v, order.currency);

  return (
    <>
      <Link className="acc-link-btn" to="/account/orders">&larr; Back to my orders</Link>

      <div className="acc-detail-head">
        <div>
          <p className="acc-eyebrow">Order</p>
          <h1 className="acc-title">{order.order_number}</h1>
          <p className="acc-subtitle">Placed on {formatDate(order.placed_at)}</p>
        </div>
        <Status value={order.status} />
      </div>

      {message && <div className="acc-alert acc-alert-ok">{message}</div>}

      <h2 className="acc-section-title">Items</h2>
      <div className="acc-table-wrap">
        <table className="acc-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Size</th>
              <th>Colour</th>
              <th>Qty</th>
              <th className="acc-num">Price</th>
              <th className="acc-num">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td data-label="Product">{i.product_name}</td>
                <td data-label="Size">{i.size}</td>
                <td data-label="Colour">{i.color}</td>
                <td data-label="Qty">{i.quantity}</td>
                <td data-label="Price" className="acc-num">{money(i.unit_price)}</td>
                <td data-label="Total" className="acc-num">{money(i.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="acc-detail-grid">
        <div>
          <h2 className="acc-section-title">Delivery</h2>
          <p className="acc-addr-lines">
            {order.shipping_name}<br />
            {order.shipping_line1}<br />
            {order.shipping_line2 && <>{order.shipping_line2}<br /></>}
            {order.shipping_city}
            {order.shipping_district ? `, ${order.shipping_district}` : ''}
            {order.shipping_postal_code ? ` ${order.shipping_postal_code}` : ''}<br />
            {order.shipping_country}<br />
            {order.shipping_phone}
          </p>
          <p className="acc-muted">Method: {formatStatus(order.delivery_method)}</p>
          {order.dispatched_at && <p className="acc-muted">Dispatched: {formatDate(order.dispatched_at)}</p>}
          {order.delivered_at && <p className="acc-muted">Delivered: {formatDate(order.delivered_at)}</p>}
        </div>

        <div>
          <h2 className="acc-section-title">Summary</h2>
          <dl className="acc-totals">
            <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            {Number(order.discount_amount) > 0 && (
              <div><dt>Discount{order.discount_code ? ` (${order.discount_code})` : ''}</dt>
                <dd>-{money(order.discount_amount)}</dd></div>
            )}
            <div><dt>Shipping</dt><dd>{money(order.shipping_fee)}</dd></div>
            {Number(order.tax_amount) > 0 && (
              <div><dt>Tax</dt><dd>{money(order.tax_amount)}</dd></div>
            )}
            <div className="acc-totals-final"><dt>Total</dt><dd>{money(order.total)}</dd></div>
          </dl>
        </div>
      </div>

      {payments.length > 0 && (
        <>
          <h2 className="acc-section-title">Payment</h2>
          <ul className="acc-list">
            {payments.map((p) => (
              <li key={p.id}>
                <div>
                  <strong>{formatStatus(p.provider)}</strong>
                  <span className="acc-muted"> &middot; {money(p.amount)}</span>
                </div>
                <Status value={['succeeded', 'refunded', 'partially_refunded'].includes(p.status) ? 'paid' : p.status} />
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="acc-section-title">Cancellation</h2>
      {cancellations.length > 0 && (
        <ul className="acc-list">
          {cancellations.map((c) => (
            <li key={c.id}>
              <div>
                <strong>{formatDate(c.created_at)}</strong>
                <span className="acc-muted"> &middot; {c.reason}</span>
              </div>
              <Status value={c.status} />
            </li>
          ))}
        </ul>
      )}

      {canCancel && !showCancel && (
        <button className="acc-btn acc-btn-inline acc-btn-ghost" onClick={() => setShowCancel(true)}>
          Request cancellation
        </button>
      )}
      {!canCancel && cancellations.length === 0 && (
        <p className="acc-muted">
          {CANCELLABLE.includes(order.status)
            ? 'No cancellation requests for this order.'
            : 'This order can no longer be cancelled.'}
        </p>
      )}
      {showCancel && (
        <form className="acc-addr-form" onSubmit={submitCancel} noValidate>
          {cancelError && <div className="acc-alert acc-alert-error">{cancelError}</div>}
          <div className="acc-field">
            <label htmlFor="cancel-reason">Why do you want to cancel?</label>
            <textarea id="cancel-reason" rows={3} value={reason}
              onChange={(e) => setReason(e.target.value)} maxLength={500} required />
          </div>
          <div className="acc-form-actions">
            <button className="acc-btn acc-btn-inline acc-btn-danger" type="submit" disabled={cancelling}>
              {cancelling ? 'Sending...' : 'Send cancellation request'}
            </button>
            <button className="acc-btn acc-btn-inline acc-btn-ghost" type="button"
              onClick={() => { setShowCancel(false); setCancelError(''); }}>
              Keep my order
            </button>
          </div>
        </form>
      )}

      {order.status === 'delivered' && (
        <>
          <h2 className="acc-section-title">Returns &amp; refunds</h2>
          <ReturnHelp orderNumber={order.order_number} />
        </>
      )}
    </>
  );
}
