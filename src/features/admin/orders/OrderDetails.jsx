import { Link, useLocation, useParams } from "react-router-dom";
import { ApiError } from "../../../api/client";
import { getAdminOrder } from "../../../api/order-ops";
import Icon from "../../../components/Icon";
import { useFetch } from "../../../hooks/useFetch";
import { USE_MOCKS } from "../../../utils/constants";
import { formatDate, formatPrice } from "../../../utils/formatters";
import OrderStatus from "./OrderStatus";
import styles from "./orders.module.css";

export default function OrderDetails() {
  const { id } = useParams();
  const { search } = useLocation();
  return <OrderDetailsContent key={id} id={id} search={search} />;
}

function OrderDetailsContent({ id, search }) {
  const { data, loading, error } = useFetch(() => getAdminOrder(id), [id]);
  const order = data?.order;
  const notFound = error instanceof ApiError && error.status === 404;

  return (
    <section className={styles.page}>
      <header className={styles.heading}>
        <div>
          <h1>{order ? `Order ${order.number}` : "Order Details"}</h1>
          {order && <p className={styles.metadata}>{formatDate(order.placedAt)} <OrderStatus status={order.status} /></p>}
          {USE_MOCKS && <p className={styles.sample}>Development sample order</p>}
        </div>
        <Link className={styles.button} to={{ pathname: "..", search }}>
          <Icon name="arrowLeft" size={15} /> Back to Orders
        </Link>
      </header>
      {loading && <p className={styles.card} role="status">Loading order details…</p>}
      {error && !notFound && <p className={styles.card} role="alert">{error.message || "Could not load order details."}</p>}
      {notFound && <p className={styles.card} role="status">Order not found. Return to All Orders to select an order.</p>}
      {order && (
        <>
          <section className={styles.card}>
            <h2>Items</h2>
            <div className={styles.tableScroll}>
              <table aria-label="Order items">
                <thead><tr><th>Product</th><th>Size</th><th>Colour</th><th>Quantity</th><th>Unit Price</th><th>Line Total</th></tr></thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <th scope="row">{item.product}</th>
                      <td>{item.size || "—"}</td><td>{item.colour || "—"}</td>
                      <td>{item.quantity}</td><td>{formatPrice(Number(item.unitPrice))}</td><td>{formatPrice(Number(item.total))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className={styles.detailsGrid}>
            <section className={styles.card}>
              <h2>Delivery details</h2>
              {order.delivery ? (
                <dl className={styles.fields}>
                  {Object.entries(order.delivery).filter(([, value]) => value).map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              ) : <p>No delivery details available.</p>}
            </section>
            <section className={styles.card}>
              <h2>Order totals</h2>
              <dl className={styles.totals}>
                <div><dt>Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
                <div><dt>Discount</dt><dd>{formatPrice(-Number(order.discount))}</dd></div>
                <div><dt>Delivery fee</dt><dd>{formatPrice(Number(order.deliveryFee))}</dd></div>
                <div><dt>Grand total</dt><dd>{formatPrice(Number(order.total))}</dd></div>
              </dl>
            </section>
          </div>
        </>
      )}
    </section>
  );
}
