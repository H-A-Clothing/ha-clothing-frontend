import { Link } from "react-router-dom";
import { getCategories, getProducts } from "../../../api/catalogue";
import { useFetch } from "../../../hooks/useFetch";
import SizeGuideTable from "../components/SizeGuideTable";
import "../shop.css";

// Size guide grouped by category (T-shirts, Tops, Blouses, Dresses).
// Each product page shows only its own size guide; this page is for browsing them by group.
export default function SizeGuidePage() {
  const { data: categories } = useFetch(getCategories, []);
  const { data: products } = useFetch(() => getProducts({ limit: 200 }), []);

  return (
    <div className="container size-guide-page">
      <header className="size-guide-page__head">
        <span className="eyebrow">Fit &amp; Measurements</span>
        <h1>
          Size <em>Guide</em>
        </h1>
        <p className="muted">
          Every H&amp;A design is measured flat, in inches. You'll also find each piece's own size guide on its
          product page.
        </p>
        {categories && (
          <nav className="size-guide-page__jump" aria-label="Size guide sections">
            {categories.map((category) => (
              <a key={category.slug} href={`#${category.slug}`} className="chip">
                {category.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {categories?.map((category) => {
        const items = products?.items.filter((p) => p.category === category.slug) ?? [];
        if (!items.length) return null;
        return (
          <section key={category.slug} id={category.slug} className="size-guide-page__section">
            <div className="section-head">
              <h2>{category.label}</h2>
              <Link to={`/shop/${category.slug}`} className="link-underline">
                Shop {category.label}
              </Link>
            </div>
            <SizeGuideTable products={items} />
          </section>
        );
      })}
    </div>
  );
}
