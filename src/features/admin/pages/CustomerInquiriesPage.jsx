import { useEffect, useMemo, useState } from "react";
import {
  listContactInquiries,
  replyToContactInquiry,
  updateContactInquiryStatus,
} from "../../../api/contact.js";

const STATUS_LABELS = {
  new: { label: "New", bg: "#f1edff", color: "#5b3df5" },
  in_progress: { label: "In Progress", bg: "#fff4e5", color: "#9a5b00" },
  resolved: { label: "Resolved", bg: "#e8f7ee", color: "#1b5e36" },
};

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function CustomerInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [banner, setBanner] = useState("");

  async function loadInquiries() {
    setLoading(true);
    setError("");
    try {
      const data = await listContactInquiries({ status: statusFilter });
      const items = data?.items ?? [];
      setInquiries(items);
      if (items.length > 0 && !items.some((i) => i.id === selectedId)) {
        setSelectedId(items[0].id);
      } else if (items.length === 0) {
        setSelectedId(null);
      }
    } catch (err) {
      setError(
        err.status === 401 || err.status === 403
          ? "Please sign in with an Admin account at /admin to view and reply to live customer messages."
          : err.message || "Unable to load customer inquiries."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter(
      (item) =>
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.referenceCode.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
    );
  }, [inquiries, searchQuery]);

  const selectedInquiry =
    filteredInquiries.find((i) => i.id === selectedId) ?? filteredInquiries[0] ?? null;

  useEffect(() => {
    setReplyText("");
    setBanner("");
  }, [selectedInquiry?.id]);

  async function handleStatusChange(newStatus) {
    if (!selectedInquiry) return;
    setUpdatingStatus(true);
    setError("");
    setBanner("");
    try {
      const res = await updateContactInquiryStatus(selectedInquiry.id, newStatus);
      const updated = res.inquiry;
      setInquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setBanner(`Marked ${updated.referenceCode} as ${STATUS_LABELS[newStatus]?.label || newStatus}.`);
    } catch (err) {
      setError(err.message || "Failed to update status.");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleSendReply(event) {
    event.preventDefault();
    if (!selectedInquiry) return;
    setError("");
    setBanner("");

    if (replyText.trim().length < 5) {
      setError("Please type a reply of at least 5 characters before sending.");
      return;
    }

    setSendingReply(true);
    try {
      const res = await replyToContactInquiry(selectedInquiry.id, replyText.trim());
      const updated = res.inquiry;
      setInquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setReplyText("");
      setBanner(
        `Reply emailed to ${updated.email} and inquiry ${updated.referenceCode} marked as Resolved.`
      );
    } catch (err) {
      setError(err.message || "Failed to send email reply.");
    } finally {
      setSendingReply(false);
    }
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1200px" }}>
      <header style={{ marginBottom: "22px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "12px" }}>
        <div>
          <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#6d4aff" }}>
            CLIENT CONCIERGE INBOX
          </p>
          <h1 style={{ margin: 0, fontSize: "26px", fontWeight: 600, color: "#141318" }}>
            Customer Inquiries
          </h1>
        </div>
        <button
          type="button"
          onClick={loadInquiries}
          style={{
            padding: "9px 16px",
            fontSize: "12px",
            fontWeight: 600,
            background: "#ffffff",
            border: "1px solid #dcd7e6",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Refresh Inbox
        </button>
      </header>

      {/* Filter & Search Bar */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginBottom: "20px", alignItems: "center" }}>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {[
            { key: "all", label: "All Messages" },
            { key: "new", label: "New" },
            { key: "in_progress", label: "In Progress" },
            { key: "resolved", label: "Resolved" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              style={{
                padding: "8px 14px",
                fontSize: "12px",
                fontWeight: 600,
                borderRadius: "4px",
                border: statusFilter === tab.key ? "1px solid #141318" : "1px solid #dcd7e6",
                background: statusFilter === tab.key ? "#141318" : "#ffffff",
                color: statusFilter === tab.key ? "#ffffff" : "#1a1820",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search by customer name, email, or HA-100001..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            flex: "1 1 260px",
            padding: "9px 14px",
            fontSize: "13.5px",
            border: "1px solid #dcd7e6",
            borderRadius: "4px",
            background: "#ffffff",
          }}
        />
      </div>

      {error && (
        <div style={{ background: "#fdf2f2", border: "1px solid #f5c2c7", color: "#842029", padding: "12px 16px", borderRadius: "4px", marginBottom: "16px", fontSize: "13.5px" }}>
          {error}
        </div>
      )}

      {banner && (
        <div style={{ background: "#f2fbf5", border: "1px solid #b7e4c7", color: "#1b4332", padding: "12px 16px", borderRadius: "4px", marginBottom: "16px", fontSize: "13.5px" }}>
          {banner}
        </div>
      )}

      {loading ? (
        <div style={{ padding: "40px", textAlign: "center", background: "#ffffff", border: "1px solid #e6e2ee", borderRadius: "4px", color: "#5c5866" }}>
          Loading customer messages...
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div style={{ padding: "40px", textAlign: "center", background: "#ffffff", border: "1px solid #e6e2ee", borderRadius: "4px", color: "#5c5866" }}>
          No customer inquiries found for this filter.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(290px, 360px) minmax(0, 1fr)", gap: "20px", alignItems: "start" }}>
          {/* Left: Message List */}
          <div style={{ background: "#ffffff", border: "1px solid #e6e2ee", borderRadius: "4px", overflow: "hidden" }}>
            {filteredInquiries.map((item) => {
              const isSelected = selectedInquiry?.id === item.id;
              const badge = STATUS_LABELS[item.status] || STATUS_LABELS.new;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "16px 18px",
                    border: "none",
                    borderBottom: "1px solid #f0ecf7",
                    background: isSelected ? "#f6f3ff" : "#ffffff",
                    borderLeft: isSelected ? "3px solid #6d4aff" : "3px solid transparent",
                    cursor: "pointer",
                    display: "block",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", gap: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#6d4aff" }}>
                      {item.referenceCode}
                    </span>
                    <span style={{ fontSize: "11px", fontWeight: 700, padding: "2px 8px", borderRadius: "999px", background: badge.bg, color: badge.color }}>
                      {badge.label}
                    </span>
                  </div>
                  <div style={{ fontSize: "14px", fontWeight: 600, color: "#141318", marginBottom: "2px" }}>
                    {item.fullName}
                  </div>
                  <div style={{ fontSize: "12px", color: "#5c5866", marginBottom: "6px" }}>
                    {item.topic}
                  </div>
                  <div style={{ fontSize: "12.5px", color: "#6c6a78", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {item.message}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Message & Reply Box */}
          {selectedInquiry && (
            <div style={{ background: "#ffffff", border: "1px solid #e6e2ee", borderRadius: "4px", padding: "24px" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", paddingBottom: "16px", borderBottom: "1px solid #ece8f4", marginBottom: "18px" }}>
                <div>
                  <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", color: "#6d4aff" }}>
                    {selectedInquiry.referenceCode} · {selectedInquiry.topic.toUpperCase()}
                  </span>
                  <h2 style={{ margin: "4px 0 4px", fontSize: "20px", color: "#141318" }}>
                    {selectedInquiry.fullName}
                  </h2>
                  <p style={{ margin: 0, fontSize: "13px", color: "#5c5866" }}>
                    Email: <strong>{selectedInquiry.email}</strong>
                    {selectedInquiry.orderNumber ? ` · Order: ${selectedInquiry.orderNumber}` : ""}
                    {selectedInquiry.createdAt ? ` · Received: ${formatDate(selectedInquiry.createdAt)}` : ""}
                  </p>
                </div>

                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {Object.entries(STATUS_LABELS).map(([key, meta]) => (
                    <button
                      key={key}
                      type="button"
                      disabled={updatingStatus || selectedInquiry.status === key}
                      onClick={() => handleStatusChange(key)}
                      style={{
                        padding: "6px 12px",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        borderRadius: "4px",
                        border: selectedInquiry.status === key ? "1px solid #141318" : "1px solid #dcd7e6",
                        background: selectedInquiry.status === key ? "#141318" : "#ffffff",
                        color: selectedInquiry.status === key ? "#ffffff" : "#1a1820",
                        cursor: selectedInquiry.status === key ? "default" : "pointer",
                      }}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Customer Message */}
              <div style={{ marginBottom: "20px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6c6a78", marginBottom: "8px" }}>
                  Customer Message
                </div>
                <div style={{ background: "#faf9fc", border: "1px solid #ece8f4", borderRadius: "4px", padding: "16px", fontSize: "14px", lineHeight: 1.7, color: "#1a1820", whiteSpace: "pre-line" }}>
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Previous Admin Reply (if already replied) */}
              {selectedInquiry.adminReply && (
                <div style={{ marginBottom: "22px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#1b5e36", marginBottom: "8px" }}>
                    Sent Reply {selectedInquiry.repliedAt ? `(${formatDate(selectedInquiry.repliedAt)})` : ""}
                  </div>
                  <div style={{ background: "#f2fbf5", border: "1px solid #b7e4c7", borderRadius: "4px", padding: "14px 16px", fontSize: "14px", lineHeight: 1.65, color: "#1b4332", whiteSpace: "pre-line" }}>
                    {selectedInquiry.adminReply}
                  </div>
                </div>
              )}

              {/* Reply Form */}
              <form onSubmit={handleSendReply}>
                <label
                  htmlFor="admin-reply-box"
                  style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#141318", marginBottom: "8px" }}
                >
                  {selectedInquiry.adminReply ? "Send Follow-Up Email Reply" : `Reply to ${selectedInquiry.fullName} (${selectedInquiry.email})`}
                </label>
                <textarea
                  id="admin-reply-box"
                  rows={4}
                  placeholder="Write your reply here... This will be emailed directly to the customer and mark the inquiry as Resolved."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    fontSize: "14px",
                    border: "1px solid #dcd7e6",
                    borderRadius: "4px",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                    marginBottom: "12px",
                  }}
                />
                <button
                  type="submit"
                  disabled={sendingReply}
                  style={{
                    background: "#141318",
                    color: "#ffffff",
                    border: "1px solid #141318",
                    padding: "11px 22px",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  {sendingReply ? "Sending Email..." : "Send Reply via Email"}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
