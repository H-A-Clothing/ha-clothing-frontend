import { useEffect, useState } from "react";
import { fetchAuditLogs } from "../../../api/system";
import "../admin.css";

function formatTimestamp(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleString("en-LK", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AuditLogPage() {
  const [moduleFilter, setModuleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadLogs(activeModule = moduleFilter, activeSearch = search) {
    setLoading(true);
    setError("");
    try {
      const result = await fetchAuditLogs({
        module: activeModule,
        search: activeSearch,
        limit: 50,
        offset: 0,
      });
      setLogs(result?.items || []);
      setTotal(result?.total ?? 0);
    } catch (err) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs("all", "");
  }, []);

  function handleFilterSubmit(e) {
    e.preventDefault();
    loadLogs(moduleFilter, search);
  }

  return (
    <div className="m8-admin-page">
      <header className="m8-page-header">
        <div>
          <p className="m8-eyebrow">Security &amp; Accountability</p>
          <h1 className="m8-title">System Audit Log</h1>
          <p className="m8-subtitle">
            Track administrative configuration changes, role updates, and system
            activities.
          </p>
        </div>

        <span className="m8-badge">{total} Recorded Events</span>
      </header>

      <form
        onSubmit={handleFilterSubmit}
        className="m8-card"
        style={{
          marginBottom: "24px",
          display: "flex",
          flexWrap: "wrap",
          gap: "16px",
          alignItems: "flex-end",
        }}
      >
        <div>
          <label className="m8-label" htmlFor="audit-module">
            Module
          </label>
          <select
            id="audit-module"
            className="m8-select"
            value={moduleFilter}
            onChange={(e) => {
              const val = e.target.value;
              setModuleFilter(val);
              loadLogs(val, search);
            }}
          >
            <option value="all">All Modules</option>
            <option value="settings">System Settings</option>
            <option value="rbac">Staff &amp; RBAC</option>
            <option value="orders">Order Operations</option>
            <option value="products">Catalogue &amp; Products</option>
          </select>
        </div>

        <div style={{ flex: "1 1 260px" }}>
          <label className="m8-label" htmlFor="audit-search">
            Search Activity or Admin Email
          </label>
          <input
            id="audit-search"
            className="m8-input"
            placeholder="e.g. delivery, senuri@haclothing.lk, role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button type="submit" className="m8-btn-primary" disabled={loading}>
          Filter Logs
        </button>
      </form>

      {error && <div className="m8-alert error">{error}</div>}

      <section className="m8-card">
        {loading ? (
          <p>Loading audit log entries...</p>
        ) : (
          <div className="m8-table-wrap">
            <table className="m8-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Admin / Actor</th>
                  <th>Module</th>
                  <th>Action</th>
                  <th>Summary</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="5">
                      No audit log records match the selected filters.
                    </td>
                  </tr>
                ) : (
                  logs.map((entry) => (
                    <tr key={entry.id}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {formatTimestamp(entry.created_at)}
                      </td>
                      <td>
                        <div>
                          <strong>{entry.actor_email}</strong>
                        </div>
                        <span
                          style={{
                            fontSize: "12px",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          {entry.actor_role}
                        </span>
                      </td>
                      <td>
                        <span className="m8-badge">{entry.module}</span>
                      </td>
                      <td style={{ fontSize: "12px", fontFamily: "monospace" }}>
                        {entry.action}
                      </td>
                      <td>{entry.summary}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
