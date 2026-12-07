import { Link } from "react-router-dom";
import { ABOUT_PILLARS, STORE_INFO } from "../storefrontContent.js";
import "../storefront.css";

export default function AboutPage() {
  return (
    <div className="sf-page">
      <div className="sf-container">
        <header className="sf-hero">
          <span className="sf-eyebrow">OUR ATELIER &amp; STORY</span>
          <h1 className="sf-title">
            Crafted for <em>everyday</em> elegance.
          </h1>
          <p className="sf-subtitle">
            Founded in Kurunegala, {STORE_INFO.brandName} creates refined,
            versatile womenswear designed to move effortlessly from morning
            engagements to evening gatherings.
          </p>
        </header>

        <section className="sf-grid-2" style={{ marginBottom: "32px" }}>
          <div className="sf-card">
            <span className="sf-meta-badge">The Beginning</span>
            <h2 className="sf-section-title">
              From Kurunegala to All of Sri Lanka
            </h2>
            <p className="sf-body-text">
              What began as a dedicated boutique on Colombo Road, Kurunegala has
              grown into a modern Sri Lankan clothing label trusted by women who
              value clean tailoring, breathable natural fabrics, and timeless
              silhouettes over fleeting trends.
            </p>
            <p className="sf-body-text" style={{ marginBottom: 0 }}>
              Each seasonal capsule is produced in limited runs so every stitch,
              button, and seam meets our atelier quality standard before it
              reaches your wardrobe.
            </p>
          </div>

          <div className="sf-card">
            <span className="sf-meta-badge">Visit Our Flagship</span>
            <h2 className="sf-section-title">
              Experience the Collection in Person
            </h2>
            <p className="sf-body-text">
              <strong>Address:</strong> {STORE_INFO.flagshipAddress}
            </p>
            <p className="sf-body-text">
              <strong>Boutique Hours:</strong>
              <br />
              {STORE_INFO.hours.map((slot) => (
                <span key={slot.days} style={{ display: "block" }}>
                  {slot.days}: {slot.time}
                </span>
              ))}
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <Link to="/" className="sf-btn-primary">
                Explore Collection
              </Link>
              <Link to="/contact" className="sf-btn-secondary">
                Contact Studio
              </Link>
            </div>
          </div>
        </section>

        <section className="sf-grid-3">
          {ABOUT_PILLARS.map((pillar) => (
            <article key={pillar.title} className="sf-card">
              <span className="sf-eyebrow">{pillar.eyebrow}</span>
              <h3 className="sf-section-title" style={{ fontSize: "22px" }}>
                {pillar.title}
              </h3>
              <p className="sf-body-text" style={{ marginBottom: 0 }}>
                {pillar.description}
              </p>
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
