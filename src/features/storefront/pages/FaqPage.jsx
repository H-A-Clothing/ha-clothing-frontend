import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "../storefrontContent.js";
import "../storefront.css";

export default function FaqPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState(FAQ_ITEMS[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="sf-page">
      <div className="sf-container" style={{ maxWidth: "840px" }}>
        <header className="sf-hero">
          <span className="sf-eyebrow">HELP CENTER</span>
          <h1 className="sf-title">
            Frequently asked <em>questions.</em>
          </h1>
          <p className="sf-subtitle">
            Quick answers on islandwide courier delivery, size exchanges,
            payment options, and garment care.
          </p>
        </header>

        <div style={{ marginBottom: "24px" }}>
          <input
            type="search"
            className="sf-input"
            placeholder="Search questions (e.g. delivery, exchange, COD, Kurunegala)..."
            aria-label="Search frequently asked questions"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sf-pill-row" role="tablist" aria-label="FAQ categories">
          {FAQ_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              className={`sf-pill ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="sf-card" style={{ textAlign: "center" }}>
            <p className="sf-body-text">
              No questions matched &ldquo;{searchQuery}&rdquo;. Try another
              keyword or reach out to our client care team directly.
            </p>
            <Link to="/contact" className="sf-btn-primary">
              Contact Client Care
            </Link>
          </div>
        ) : (
          <div>
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="sf-faq-item">
                  <button
                    type="button"
                    className="sf-faq-question"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span
                      style={{
                        fontSize: "20px",
                        fontWeight: 400,
                        color: "#6d4aff",
                        lineHeight: 1,
                      }}
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="sf-faq-answer">
                      <span className="sf-meta-badge">{item.category}</span>
                      <p style={{ margin: 0 }}>{item.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div
          className="sf-card"
          style={{
            marginTop: "36px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <div>
            <h2
              className="sf-section-title"
              style={{ fontSize: "22px", marginBottom: "4px" }}
            >
              Still need assistance?
            </h2>
            <p className="sf-body-text" style={{ marginBottom: 0 }}>
              Our team is available Monday to Saturday, 9:30 AM – 7:30 PM.
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link to="/policies" className="sf-btn-secondary">
              Store Policies
            </Link>
            <Link to="/contact" className="sf-btn-primary">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
