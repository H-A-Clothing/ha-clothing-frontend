import styles from "./AdminDashboard.module.css";

export default function AdminModulePage({ label, summary }) {
  return (
    <div className={styles.dashboard}>
      <h1>{label}</h1>
      <section className={styles.overview}>
        <h2>Coming soon</h2>
        <p>{summary}</p>
      </section>
    </div>
  );
}
