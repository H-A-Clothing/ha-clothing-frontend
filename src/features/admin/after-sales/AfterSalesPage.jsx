import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import styles from "./AfterSalesPage.module.css";

const queues = {
  cancellations: { label: "Cancellations", statuses: ["Pending", "Approved", "Rejected"] },
  returns: { label: "Returns", statuses: ["Pending", "Received", "Rejected"] },
  exchanges: { label: "Exchanges", statuses: ["Pending", "Completed", "Rejected"] },
  refunds: { label: "Refunds", statuses: ["Pending", "Completed", "Failed"] },
};

const dateFormat = new Intl.DateTimeFormat("en-LK", {
  dateStyle: "medium",
  timeZone: "Asia/Colombo",
});

function requestUrl(tab, status, reference) {
  const params = new URLSearchParams({ tab });
  if (status) params.set("status", status);
  if (reference) params.set("request", reference);
  return `?${params}`;
}

function StatusBadge({ status }) {
  return <span className={styles.badge} data-status={status}>{status}</span>;
}

function RequestDetails({ request, tab }) {
  const isRefund = tab === "refunds";

  return (
    <>
      <dl className={styles.details}>
        <div><dt>Order number</dt><dd>{request.order}</dd></div>
        <div><dt>Date</dt><dd>{dateFormat.format(new Date(request.date))}</dd></div>
        <div>
          <dt>{isRefund ? "Refund status" : tab === "cancellations" ? "Decision status" : "Request status"}</dt>
          <dd><StatusBadge status={request.status} /></dd>
        </div>
        {request.reason && <div><dt>Reason</dt><dd>{request.reason}</dd></div>}
        {isRefund && <>
          <div><dt>Amount</dt><dd>{new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: request.currency,
            currencyDisplay: "code",
          }).format(request.amount)}</dd></div>
          <div><dt>Currency</dt><dd>{request.currency}</dd></div>
        </>}
      </dl>
      {request.items && (
        <div className={styles.items}>
          <h3>Requested items</h3>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Reason</th>
                  {tab === "exchanges" && <th scope="col">Replacement variant</th>}
                </tr>
              </thead>
              <tbody>
                {request.items.map((item) => (
                  <tr key={item.name}>
                    <th scope="row">{item.name}</th><td>{item.quantity}</td><td>{item.reason}</td>
                    {tab === "exchanges" && <td>{item.replacement ?? "Pending selection"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export default function AfterSalesPage() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get("tab");
  const tab = Object.hasOwn(queues, requestedTab) ? requestedTab : "cancellations";
  const reference = params.get("request");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let current = true;
    import("./sampleRequests")
      .then(({ default: samples }) => { if (current) setData(samples); })
      .catch(() => { if (current) setError("Could not load the development sample data."); });
    return () => { current = false; };
  }, []);

  const records = data?.[tab] ?? [];
  const { label, statuses } = queues[tab];
  const requestedStatus = params.get("status");
  const status = statuses.includes(requestedStatus) ? requestedStatus : "";
  const visibleRecords = status ? records.filter((record) => record.status === status) : records;
  const request = records.find((record) => record.reference === reference);
  const unavailable = !import.meta.env.DEV;
  const loading = !unavailable && !data && !error;

  return (
    <div className={styles.page}>
      <header>
        {reference && <Link className={styles.back} to={requestUrl(tab, status)}>← Back to After-Sales</Link>}
        <h1>After-Sales</h1>
        {import.meta.env.DEV && <p className={styles.notice}>Development only · Sample data</p>}
      </header>

      {!reference && (
        <nav className={styles.tabs} aria-label="After-Sales queues">
          {Object.entries(queues).map(([key, { label }]) => (
            <Link key={key} to={requestUrl(key)} aria-current={tab === key ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      )}

      <section className={styles.card} aria-labelledby="after-sales-heading" aria-busy={loading}>
        <div className={styles.cardHeader}>
          <h2 id="after-sales-heading">{reference || label}</h2>
          {!reference && (
            <label className={styles.filter}>
              Status
              <select value={status} disabled={!data} onChange={(event) => {
                const next = new URLSearchParams({ tab });
                if (event.target.value) next.set("status", event.target.value);
                setParams(next, { replace: true });
              }}>
                <option value="">All statuses</option>
                {statuses.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>
          )}
        </div>
        {unavailable && <p className={styles.message} role="status">After-Sales data is unavailable until the staff API is connected.</p>}
        {loading && <p className={styles.message} role="status">Loading {reference ? "request" : label.toLowerCase()}…</p>}
        {error && <p className={styles.message} role="alert">{error}</p>}
        {data && reference && (request
          ? <RequestDetails request={request} tab={tab} />
          : <p className={styles.message} role="alert">This reference could not be found in {label.toLowerCase()}.</p>)}
        {data && !reference && (visibleRecords.length ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">{tab === "refunds" ? "Refund reference" : "Request reference"}</th>
                  <th scope="col">Order number</th><th scope="col">Date</th>
                  <th scope="col">Status</th><th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleRecords.map((record) => (
                  <tr key={record.reference}>
                    <th scope="row">{record.reference}</th>
                    <td>{record.order}</td>
                    <td>{dateFormat.format(new Date(record.date))}</td>
                    <td><StatusBadge status={record.status} /></td>
                    <td><Link className={styles.view} to={requestUrl(tab, status, record.reference)} aria-label={`View ${record.reference}`}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className={styles.message} role="status">No {label.toLowerCase()} {status ? "match this status." : "found."}</p>)}
      </section>
    </div>
  );
}
