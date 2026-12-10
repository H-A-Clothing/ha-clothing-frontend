import { useState } from "react";
import { Link } from "react-router-dom";
import { submitContactInquiry } from "../../../api/contact.js";
import { STORE_INFO } from "../storefrontContent.js";
import "../storefront.css";

const INITIAL_FORM = {
  fullName: "",
  email: "",
  orderNumber: "",
  topic: "Order & Delivery",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmittedInquiry(null);

    if (!form.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please include a brief message (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitContactInquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        topic: form.topic,
        orderNumber: form.orderNumber.trim() || null,
        message: form.message.trim(),
      });
      setSubmittedInquiry(response.inquiry);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || "Unable to submit your inquiry right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sf-page">
      <div className="sf-container">
        <header className="sf-hero">
          <span className="sf-eyebrow">CLIENT CONCIERGE</span>
          <h1 className="sf-title">
            We&apos;re here to <em>assist</em> you.
          </h1>
          <p className="sf-subtitle">
            Have a question about sizing, an active delivery, or an exchange?
            Reach out to our Kurunegala client care team.
          </p>
        </header>

        <div className="sf-grid-2">
          <div className="sf-card">
            <h2 className="sf-section-title">Send Us a Message</h2>
            <p className="sf-body-text">
              We respond to all email inquiries within one business day.
            </p>

            {submittedInquiry && (
              <div className="sf-alert-success" role="status">
                <strong>
                  Thank you, {submittedInquiry.fullName} — your message has been saved.
                </strong>
                <br />
                Reference ID: <code>{submittedInquiry.referenceCode}</code>. Our
                team will reply to <strong>{submittedInquiry.email}</strong> shortly.
              </div>
            )}

            {error && (
              <div className="sf-alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="sf-field">
                <label className="sf-label" htmlFor="contact-name">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  name="fullName"
                  type="text"
                  className="sf-input"
                  placeholder="e.g. Nethmi Perera"
                  value={form.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="sf-field">
                <label className="sf-label" htmlFor="contact-email">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="sf-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              <div className="sf-grid-2">
                <div className="sf-field">
                  <label className="sf-label" htmlFor="contact-topic">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    className="sf-select"
                    value={form.topic}
                    onChange={handleChange}
                  >
                    <option value="Order & Delivery">Order &amp; Delivery</option>
                    <option value="Size & Fit Advice">Size &amp; Fit Advice</option>
                    <option value="Returns & Exchanges">Returns &amp; Exchanges</option>
                    <option value="Payments & Billing">Payments &amp; Billing</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div className="sf-field">
                  <label className="sf-label" htmlFor="contact-order">
                    Order Number (Optional)
                  </label>
                  <input
                    id="contact-order"
                    name="orderNumber"
                    type="text"
                    className="sf-input"
                    placeholder="e.g. ORD-1024"
                    value={form.orderNumber}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="sf-field">
                <label className="sf-label" htmlFor="contact-message">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  className="sf-textarea"
                  placeholder="How can our team help you today?"
                  value={form.message}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="sf-btn-primary" disabled={submitting}>
                {submitting ? "Sending Inquiry..." : "Send Inquiry"}
              </button>
            </form>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div className="sf-card">
              <span className="sf-meta-badge">Direct Channels</span>
              <h2 className="sf-section-title">Boutique &amp; WhatsApp Desk</h2>
              <p className="sf-body-text">
                <strong>Flagship Boutique:</strong>
                <br />
                {STORE_INFO.flagshipAddress}
              </p>
              <p className="sf-body-text">
                <strong>WhatsApp &amp; Hotline:</strong>
                <br />
                <a
                  href={`https://wa.me/${STORE_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "#6d4aff", fontWeight: 600 }}
                >
                  {STORE_INFO.phoneDisplay}
                </a>
              </p>
              <p className="sf-body-text" style={{ marginBottom: 0 }}>
                <strong>Email Support:</strong>
                <br />
                <a
                  href={`mailto:${STORE_INFO.supportEmail}`}
                  style={{ color: "#6d4aff", fontWeight: 600 }}
                >
                  {STORE_INFO.supportEmail}
                </a>
              </p>
            </div>

            <div className="sf-card">
              <span className="sf-meta-badge">Opening Hours</span>
              <h2 className="sf-section-title">Visit Us in Kurunegala</h2>
              {STORE_INFO.hours.map((slot) => (
                <p key={slot.days} className="sf-body-text">
                  <strong>{slot.days}:</strong> {slot.time}
                </p>
              ))}
              <Link to="/faq" className="sf-btn-secondary" style={{ marginTop: "8px" }}>
                Browse Common Questions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
