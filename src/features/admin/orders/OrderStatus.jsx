import { orderStatuses } from "./orderData";
import styles from "./orders.module.css";

export default function OrderStatus({ status }) {
  return <span className={styles.badge} data-status={status}>{orderStatuses[status] ?? "Unknown"}</span>;
}
