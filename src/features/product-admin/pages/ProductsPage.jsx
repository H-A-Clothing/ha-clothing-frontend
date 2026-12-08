import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteProduct as deleteProductRequest, listCategories, listProducts, updateProduct } from "../../../api/products";
import { errorMessage, formatMoney } from "../utils";

const PAGE_SIZE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0 });
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: "", category_id: "", is_active: "" });
  const [searchDraft, setSearchDraft] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    listCategories()
      .then((response) => setCategories(response.data))
      .catch(() => {}); // the filter just stays empty; the product list shows its own error
  }, []);

  useEffect(() => {
    let current = true;
    setLoading(true);
    listProducts({ page, limit: PAGE_SIZE, ...filters })
      .then((response) => {
        if (!current) return;
        setProducts(response.data);
        setMeta(response.meta);
        setError("");
      })
      .catch((requestError) => current && setError(errorMessage(requestError, "Could not load products.")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [page, filters, reloadKey]);

  const applyFilter = (name, value) => {
    setConfirmingDeleteId(null);
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPage(1);
  };

  const toggleActive = async (product) => {
    const { id, name } = product;
    const makeActive = !product.is_active;
    setError("");
    setNotice("");
    setConfirmingDeleteId(null);
    try {
      await updateProduct(id, { is_active: makeActive });
      setNotice(`${name} ${makeActive ? "is now on sale in the shop" : "has been hidden from the shop"}.`);
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const removeProduct = async (product) => {
    setError("");
    setNotice("");
    setDeletingId(product.id);
    try {
      await deleteProductRequest(product.id);
      setConfirmingDeleteId(null);
      setNotice(`${product.name} was removed from the catalogue. Order, review, and stock history was preserved.`);
      if (products.length === 1 && page > 1) setPage((current) => current - 1);
      else setReloadKey((key) => key + 1);
    } catch (requestError) {
      setError(errorMessage(requestError, "Could not delete this product."));
    } finally {
      setDeletingId(null);
    }
  };

  const productPendingDeletion = products.find((product) => product.id === confirmingDeleteId);
  const pageCount = Math.max(1, Math.ceil(meta.total / meta.limit));

  return (
    <section className="pa-content">
      <div className="pa-heading">
        <div>
          <div className="pa-eyebrow">H&amp;A · Product admin</div>
          <h1>
            All <em>Products</em>
          </h1>
          <p>Add new pieces, update prices and photos, and switch products on or off.</p>
        </div>
        <Link to="new" className="pa-button pa-button--primary">+ Add product</Link>
      </div>

      {error && <p className="pa-alert pa-alert--error" role="alert">{error}</p>}
      {notice && <p className="pa-alert pa-alert--success" role="status">{notice}</p>}
      {productPendingDeletion && (
        <p className="pa-alert pa-alert--info" role="status">
          Confirm deleting {productPendingDeletion.name}? It will be removed from the catalogue, while order, review, and stock history is kept.
        </p>
      )}

      <div className="pa-card">
        <div className="pa-toolbar">
          <form
            className="pa-search"
            onSubmit={(event) => {
              event.preventDefault();
              applyFilter("search", searchDraft.trim());
            }}
          >
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search by name"
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
            />
            <button type="submit" className="pa-button pa-button--small">Search</button>
          </form>
          <select aria-label="Filter by category" value={filters.category_id} onChange={(event) => applyFilter("category_id", event.target.value)}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>{category.name}</option>
            ))}
          </select>
          <select aria-label="Filter by status" value={filters.is_active} onChange={(event) => applyFilter("is_active", event.target.value)}>
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Hidden</option>
          </select>
          <span className="pa-toolbar-count">{meta.total} products</span>
        </div>

        <div className="pa-table-wrap">
          <table className="pa-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Variants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image_url ? (
                      <img className="pa-thumb" src={product.image_url} alt="" />
                    ) : (
                      <span className="pa-thumb pa-thumb--empty">No photo</span>
                    )}
                  </td>
                  <td>
                    <strong>{product.name}</strong>
                    <small>{product.collection || product.slug}</small>
                    <div className="pa-product-tags">
                      {product.is_new_arrival && <span className="pa-tag pa-tag--on">New arrival</span>}
                      {product.sale_price !== null && <span className="pa-tag pa-tag--off">On sale</span>}
                    </div>
                  </td>
                  <td>{product.category_name}</td>
                  <td>
                    {product.sale_price !== null ? (
                      <>
                        <strong>{formatMoney(product.sale_price)}</strong>
                        <small className="pa-price-old">{formatMoney(product.price)}</small>
                      </>
                    ) : (
                      formatMoney(product.price)
                    )}
                  </td>
                  <td>{product.variant_count}</td>
                  <td>
                    <span className={`pa-tag ${product.is_active ? "pa-tag--on" : "pa-tag--off"}`}>
                      {product.is_active ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="pa-actions">
                    <Link to={`${product.id}/edit`} className="pa-button pa-button--small">Edit</Link>
                    {confirmingDeleteId === product.id ? (
                      <>
                        <button
                          type="button"
                          className="pa-button pa-button--small pa-button--danger"
                          onClick={() => removeProduct(product)}
                          disabled={deletingId === product.id}
                        >
                          {deletingId === product.id ? "Deleting…" : "Confirm delete"}
                        </button>
                        <button
                          type="button"
                          className="pa-button pa-button--small"
                          onClick={() => setConfirmingDeleteId(null)}
                          disabled={deletingId === product.id}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="pa-button pa-button--small" onClick={() => toggleActive(product)}>
                          {product.is_active ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          className="pa-button pa-button--small pa-button--delete"
                          onClick={() => {
                            setError("");
                            setNotice("");
                            setConfirmingDeleteId(product.id);
                          }}
                          aria-label={`Delete ${product.name}`}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <div className="pa-empty">Loading products…</div>}
          {!loading && !products.length && !error && <div className="pa-empty">No products match. Try another search, or add a product.</div>}
        </div>

        <div className="pa-pagination">
          <button
            type="button"
            className="pa-button pa-button--small"
            disabled={page <= 1}
            onClick={() => {
              setConfirmingDeleteId(null);
              setPage(page - 1);
            }}
          >
            Previous
          </button>
          <span>Page {meta.page} of {pageCount}</span>
          <button
            type="button"
            className="pa-button pa-button--small"
            disabled={page >= pageCount}
            onClick={() => {
              setConfirmingDeleteId(null);
              setPage(page + 1);
            }}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}