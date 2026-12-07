import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../../components/Icon";
import { getCategories } from "../../../api/catalogue";
import { useFetch } from "../../../hooks/useFetch";
import AboutStatement from "../components/AboutStatement";
import HeroSlider from "../components/HeroSlider";
import ProductGrid from "../components/ProductGrid";
import { useProducts } from "../hooks/useProducts";
import "../shop.css";

const EDIT_TABS = [
  { label: "All Products", category: undefined },
  { label: "T-shirts", category: "t-shirts" },
  { label: "Tops", category: "tops" },
  { label: "Blouses", category: "blouses" },
  { label: "Dresses", category: "dresses" },
];

const VALUES = [
  { icon: "scissors", title: "Ethical Craftsmanship", text: "Each piece is cut and finished in small batches." },
  { icon: "truck", title: "Express Courier", text: "Complimentary delivery on orders over LKR 15,000." },
  { icon: "leaf", title: "Conscious Packaging", text: "Plastic-free, reusable garment boxes." },
];

export default function HomePage() {
  const [tab, setTab] = useState(EDIT_TABS[0]);
  const [retryKey, setRetryKey] = useState(0);
  const { data: categories, error: categoriesError } = useFetch(getCategories, [retryKey]);
  const { data: weekly, loading, error: productsError } = useProducts(
    { category: tab.category, sort: "newest", limit: 4 },
    retryKey
  );
  const retry = () => setRetryKey((key) => key + 1);

  return (
    <div className="home">
      <HeroSlider />

      <section className="container home-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Shop by category</span>
            <h2>Wardrobe Architectures</h2>
          </div>
          <Link to="/shop" className="link-underline">
            View all <Icon name="arrowRight" size={12} />
          </Link>
        </div>
        {categoriesError ? (
          <div className="empty-state" role="alert">
            <p>Categories could not be loaded. Check that the backend and database are running.</p>
            <button type="button" className="btn btn--outline" onClick={retry}>Try again</button>
          </div>
        ) : categories?.length ? (
          <div className="category-grid">
            {categories.map((category) => (
              <Link key={category.slug} to={`/shop/${category.slug}`} className="category-card">
                <div className="category-card__media">
                  {category.image && (
                    <img
                      className="category-card__image"
                      src={category.image}
                      alt={`${category.label} collection`}
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="category-card__body">
                  <div>
                    <h3>{category.label}</h3>
                    <span className="eyebrow">{category.count} styles available</span>
                  </div>
                  <Icon name="arrowUpRight" size={18} />
                </div>
              </Link>
            ))}
          </div>
        ) : categories ? (
          <p className="empty-state">No product categories are available yet.</p>
        ) : null}
      </section>

      <section className="container home-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Capsule release</span>
            <h2>The Weekly Edit</h2>
          </div>
          <div className="tabs" role="tablist">
            {EDIT_TABS.map((item) => (
              <button
                key={item.label}
                type="button"
                role="tab"
                aria-selected={tab === item}
                className={`tab${tab === item ? " is-active" : ""}`}
                onClick={() => setTab(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        {productsError ? (
          <div className="empty-state" role="alert">
            <h3>Products could not be loaded</h3>
            <p>Check that the backend and database are running, then try again.</p>
            <button type="button" className="btn btn--outline" onClick={retry}>Try again</button>
          </div>
        ) : (
          <ProductGrid
            products={weekly?.items}
            loading={loading}
            columns={4}
            skeletonCount={4}
            empty={
              <div className="empty-state">
                <h3>No products are available yet</h3>
                <p>Add active products in the admin catalogue or run the product seed.</p>
              </div>
            }
          />
        )}
      </section>

      <AboutStatement />

      <section className="container home-section manifesto">
        <div>
          <span className="eyebrow">Atelier manifesto</span>
          <blockquote className="manifesto__quote">
            “Femininity meets refined structure, designed in limited drops to celebrate individuality.”
          </blockquote>
        </div>
        <div className="manifesto__values">
          {VALUES.map((value) => (
            <div key={value.title} className="value-card card">
              <Icon name={value.icon} size={20} />
              <h4>{value.title}</h4>
              <p className="muted">{value.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
