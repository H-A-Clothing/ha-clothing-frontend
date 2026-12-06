import { Link, useSearchParams } from "react-router-dom";
import Pagination from "../../../components/Pagination";
import { useFetch } from "../../../hooks/useFetch";
import { formatDate, formatPrice } from "../../../utils/formatters";
import { listOrders, orderPageSize, orderStatuses } from "./orderData";
import OrderStatus from "./OrderStatus";
import styles from "./orders.module.css";

export default function AllOrders() {
  const [params, setParams] = useSearchParams();
  const status = Object.hasOwn(orderStatuses, params.get("status")) ? params.get("status") : "";
  const { data, loading, error } = useFetch(listOrders);
  const filtered = (data ?? []).filter((order) => !status || order.status === status);
  const totalPages = Math.max(1, Math.ceil(filtered.length / orderPageSize));
  const requestedPage = Number(params.get("page"));
  const page = Number.isInteger(requestedPage) ? Math.min(totalPages, Math.max(1, requestedPage)) : 1;
  const rows = filtered.slice((page - 1) * orderPageSize, page * orderPageSize);
  const search = params.toString();

  function updateFilters(nextStatus, nextPage) {
    const next = new URLSearchParams();
    if (nextStatus) next.set("status", nextStatus);
    if (nextPage > 1) next.set("page", nextPage);
    setParams(next);
  }

  return (
    <section className={styles.page}>
      <h1>All Orders</h1>
      {import.meta.env.DEV && <p className={styles.sample}>Development sample orders</p>}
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
                      <td>{formatPrice(order.total)}</td>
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
