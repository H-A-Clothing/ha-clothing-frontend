import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { POLICY_SECTIONS } from "../storefrontContent.js";
import "../storefront.css";

const SECTION_KEYS = Object.keys(POLICY_SECTIONS);

export default function PoliciesPage({ defaultTab }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryTab = searchParams.get("tab");
  const resolvedInitial = SECTION_KEYS.includes(queryTab)
    ? queryTab
    : SECTION_KEYS.includes(defaultTab)
      ? defaultTab
      : "shipping";

  const [activeTab, setActiveTab] = useState(resolvedInitial);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    if (paramTab && SECTION_KEYS.includes(paramTab)) {
      setActiveTab(paramTab);
    } else if (defaultTab && SECTION_KEYS.includes(defaultTab)) {
      setActiveTab(defaultTab);
    }
  }, [searchParams, defaultTab]);

  function handleSelectTab(key) {
    setActiveTab(key);
    setSearchParams({ tab: key });
  }

  const currentPolicy = POLICY_SECTIONS[activeTab];

  return (
    <div className="sf-page">
      <div className="sf-container" style={{ maxWidth: "880px" }}>
        <header className="sf-hero">
          <span className="sf-eyebrow">TRANSPARENCY &amp; CARE</span>
          <h1 className="sf-title">
            Store <em>policies.</em>
          </h1>
          <p className="sf-subtitle">
            Clear guidelines on islandwide shipping, 14-day garment exchanges,
            customer privacy, and terms of service.
          </p>
        </header>

        <div className="sf-pill-row" role="tablist" aria-label="Store policy sections">
          {SECTION_KEYS.map((key) => {
            const section = POLICY_SECTIONS[key];
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                className={`sf-pill ${activeTab === key ? "active" : ""}`}
                onClick={() => handleSelectTab(key)}
              >
                {section.label}
              </button>
            );
          })}
        </div>

        <article className="sf-card">
          <span className="sf-meta-badge">
            Last Updated: {currentPolicy.updatedAt}
          </span>
          <h2 className="sf-section-title">{currentPolicy.label}</h2>
          <p className="sf-body-text">{currentPolicy.intro}</p>
          <ul className="sf-list">
            {currentPolicy.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>

          <div
            style={{
              marginTop: "28px",
              paddingTop: "20px",
              borderTop: "1px solid var(--color-border, #e6e2ee)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "13.5px", color: "var(--color-text-muted, #5c5866)" }}>
              Need clarification on any policy?
            </span>
            <div style={{ display: "flex", gap: "12px" }}>
              <Link to="/faq" className="sf-btn-secondary">
                Read FAQs
              </Link>
              <Link to="/contact" className="sf-btn-primary">
                Ask Our Team
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
