import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { listAdminOrders } from "../../../api/order-ops";
import Pagination from "../../../components/Pagination";
import { useFetch } from "../../../hooks/useFetch";
import { USE_MOCKS } from "../../../utils/constants";
import { formatDate, formatPrice } from "../../../utils/formatters";
import { orderPageSize, orderStatuses } from "./orderData";
import OrderStatus from "./OrderStatus";
import styles from "./orders.module.css";

export default function AllOrders() {
  const [params, setParams] = useSearchParams();
  const status = Object.hasOwn(orderStatuses, params.get("status")) ? params.get("status") : "";
  const requestedPage = Number(params.get("page"));
  const page = Number.isInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const { data, loading, error } = useFetch(
    () => listAdminOrders({ page, limit: orderPageSize, status }),
    [page, status],
  );
  const rows = data?.orders ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.pagination.total ?? 0) / orderPageSize));
  const search = params.toString();

  function updateFilters(nextStatus, nextPage) {
    const next = new URLSearchParams();
    if (nextStatus) next.set("status", nextStatus);
    if (nextPage > 1) next.set("page", nextPage);
    setParams(next);
  }

  // Go to the last page when the URL asks for a page past the end.
  useEffect(() => {
    if (data?.pagination.page !== page || page <= totalPages) return;
    const next = new URLSearchParams(params);
    next.set("page", totalPages);
    setParams(next, { replace: true });
  }, [data, page, totalPages, params, setParams]);

  return (
    <section className={styles.page}>
      <h1>All Orders</h1>
      {USE_MOCKS && <p className={styles.sample}>Development sample orders</p>}
      <div className={styles.card}>
        <div className={styles.filter}>
          <label htmlFor="order-status-filter">Order status</label>
          <select id="order-status-filter" value={status} onChange={(event) => updateFilters(event.target.value, 1)}>
            <option value="">All statuses</option>
            {Object.entries(orderStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        {loading && <p className={styles.message} role="status">Loading orders…</p>}
        {error && <p className={styles.message} role="alert">{error.message || "Could not load orders."}</p>}
        {!loading && !error && (
          <>
            <div className={styles.tableScroll}>
              <table aria-label="Orders">
                <thead><tr><th>Order Number</th><th>Placed Date</th><th>Order Status</th><th>Total</th><th>View</th></tr></thead>
                <tbody>
                  {rows.map((order) => (
                    <tr key={order.id}>
                      <th scope="row">{order.number}</th>
                      <td>{formatDate(order.placedAt)}</td>
                      <td><OrderStatus status={order.status} /></td>
                      <td>{formatPrice(Number(order.total))}</td>
                      <td><Link className={styles.button} to={{ pathname: order.id, search }} aria-label={`View order ${order.number}`}>View</Link></td>
                    </tr>
                  ))}
                  {!rows.length && <tr><td colSpan={5}>{status ? "No orders match this status." : "No orders to display."}</td></tr>}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={(nextPage) => updateFilters(status, nextPage)} />
          </>
        )}
      </div>
    </section>
  );
}
