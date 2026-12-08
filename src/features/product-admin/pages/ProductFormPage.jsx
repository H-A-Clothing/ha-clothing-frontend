import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  createProduct,
  createVariantsBulk,
  deleteProductImage,
  getProduct,
  listCategories,
  listColors,
  updateProduct,
  updateProductImage,
  updateVariant,
  uploadProductImages,
} from "../../../api/products";
import { SIZE_OPTIONS, errorMessage } from "../utils";

const emptyForm = {
  category_id: "",
  name: "",
  collection: "",
  badge: "",
  price: "",
  sale_price: "",
  description: "",
  fabric_care: "",
  is_active: true,
  is_featured: false,
  is_new_arrival: false,
};

const toForm = (product) => ({
  category_id: String(product.category_id),
  name: product.name,
  collection: product.collection ?? "",
  badge: product.badge ?? "",
  price: String(product.price),
  sale_price: product.sale_price === null ? "" : String(product.sale_price),
  description: product.description ?? "",
  fabric_care: product.fabric_care ?? "",
  is_active: product.is_active,
  is_featured: product.is_featured,
  is_new_arrival: product.is_new_arrival ?? product.badge === "New",
});

const toggleIn = (list, value) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

export default function ProductFormPage() {
  const { id } = useParams();
  const productId = id ? Number(id) : null;
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [product, setProduct] = useState(null); // the saved product, with its variants and photos
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice ?? "");

  const [pickSizes, setPickSizes] = useState([]);
  const [pickColors, setPickColors] = useState([]);
  const [addingVariants, setAddingVariants] = useState(false);

  const [files, setFiles] = useState([]);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);

  // After "Create product" the page moves to the edit URL without remounting, so pick up the message here.
  useEffect(() => {
    if (location.state?.notice) setNotice(location.state.notice);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let current = true;
    setLoading(Boolean(productId));
    Promise.all([listCategories(), listColors(), productId ? getProduct(productId) : Promise.resolve(null)])
      .then(([categoryResponse, colorResponse, productResponse]) => {
        if (!current) return;
        setCategories(categoryResponse.data);
        setColors(colorResponse.data);
        if (productResponse) {
          setProduct(productResponse.data);
          setForm(toForm(productResponse.data));
        } else {
          setProduct(null);
          setForm(emptyForm);
        }
      })
      .catch((requestError) => current && setError(errorMessage(requestError, "Could not load this page.")))
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [productId]);

  const onChange = (event) => {
    const { name, type, checked, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
  };

  const reload = async () => {
    const response = await getProduct(productId);
    setProduct(response.data);
  };

  const run = async (action, successMessage) => {
    setError("");
    setNotice("");
    try {
      await action();
      if (successMessage) setNotice(successMessage);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  // ---- details ----
  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      category_id: Number(form.category_id),
      name: form.name.trim(),
      collection: form.collection.trim() || null,
      badge: form.badge.trim() || null,
      price: Number(form.price),
      sale_price: form.sale_price === "" ? null : Number(form.sale_price),
      description: form.description.trim() || null,
      fabric_care: form.fabric_care.trim() || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      is_new_arrival: form.is_new_arrival,
    };
    try {
      if (productId) {
        const response = await updateProduct(productId, payload);
        setProduct(response.data);
        setForm(toForm(response.data));
        setNotice("Product saved.");
      } else {
        const response = await createProduct(payload);
        navigate(`../${response.data.id}/edit`, {
          state: { notice: "Product created. Now add its sizes, colours and photos below." },
        });
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  // ---- sizes and colours ----
  const addVariants = async () => {
    setAddingVariants(true);
    await run(async () => {
      const response = await createVariantsBulk(productId, { color_ids: pickColors, sizes: pickSizes });
      const { created, skipped } = response.data;
      setNotice(
        `Added ${created.length} variant${created.length === 1 ? "" : "s"}` +
          (skipped ? ` (${skipped} already existed).` : ".")
      );
      setPickSizes([]);
      setPickColors([]);
      await reload();
    });
    setAddingVariants(false);
  };

  const toggleVariant = (variant) =>
    run(async () => {
      await updateVariant(variant.id, { is_active: !variant.is_active });
      await reload();
    });

  // ---- photos ----
  const uploadPhotos = async () => {
    setUploading(true);
    await run(async () => {
      const response = await uploadProductImages(productId, files);
      setProduct((previous) => ({ ...previous, images: response.data }));
      setFiles([]);
      setFileInputKey((key) => key + 1);
      setNotice(`Uploaded ${files.length} photo${files.length === 1 ? "" : "s"}.`);
    });
    setUploading(false);
  };

  const makeMain = (image) =>
    run(async () => {
      await updateProductImage(image.id, { is_primary: true });
      await reload();
    }, "Main photo changed.");

  const removePhoto = (image) =>
    run(async () => {
      await deleteProductImage(image.id);
      setConfirmingId(null);
      await reload();
    }, "Photo deleted.");

  const sectionsBlocked = !product;

  return (
    <section className="pa-content pa-content--narrow">
      <div className="pa-heading">
        <div>
          <div className="pa-eyebrow">
            <Link to="..">← All products</Link>
          </div>
          <h1>
            {productId ? "Edit" : "Add"} <em>Product</em>
          </h1>
          <p>{productId ? product?.name ?? "" : "Fill in the details, save, then add sizes, colours and photos."}</p>
        </div>
      </div>

      {error && <p className="pa-alert pa-alert--error" role="alert">{error}</p>}
      {notice && <p className="pa-alert pa-alert--success" role="status">{notice}</p>}
      {loading && <div className="pa-empty">Loading…</div>}

      {!loading && (
        <>
          <form className="pa-card" onSubmit={onSubmit}>
            <div className="pa-card-head">
              <h2>Product details</h2>
            </div>
            <div className="pa-form-body">
              <div className="pa-form-grid">
                <label className="pa-field">
                  <span>Name <b>*</b></span>
                  <input name="name" value={form.name} onChange={onChange} maxLength={200} required />
                </label>
                <label className="pa-field">
                  <span>Category <b>*</b></span>
                  <select name="category_id" value={form.category_id} onChange={onChange} required>
                    <option value="">Choose a category</option>
                    {categories.map((category) => (
                      <option value={category.id} key={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <label className="pa-field">
                  <span>Price <b>*</b></span>
                  <input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={onChange} required />
                </label>
                <label className="pa-field">
                  <span>Sale price</span>
                  <input name="sale_price" type="number" min="0.01" step="0.01" value={form.sale_price} onChange={onChange} placeholder="Leave empty to remove sale pricing" />
                </label>
                <label className="pa-field">
                  <span>Collection</span>
                  <input name="collection" value={form.collection} onChange={onChange} maxLength={100} placeholder="e.g. Silk Capsule" />
                </label>
                <label className="pa-field">
                  <span>Badge</span>
                  <input name="badge" value={form.badge} onChange={onChange} maxLength={30} placeholder="e.g. New" />
                </label>
              </div>
              <label className="pa-field">
                <span>Description</span>
                <textarea name="description" value={form.description} onChange={onChange} maxLength={5000} />
              </label>
              <label className="pa-field">
                <span>Fabric and care</span>
                <textarea name="fabric_care" value={form.fabric_care} onChange={onChange} maxLength={5000} />
              </label>
              <div className="pa-checks">
                <label>
                  <input type="checkbox" name="is_active" checked={form.is_active} onChange={onChange} />
                  Show in the shop
                </label>
                <label>
                  <input type="checkbox" name="is_featured" checked={form.is_featured} onChange={onChange} />
                  Featured
                </label>
                <label>
                  <input type="checkbox" name="is_new_arrival" checked={form.is_new_arrival} onChange={onChange} />
                  Show in New Arrivals
                </label>
              </div>
              <div className="pa-form-actions">
                <Link to=".." className="pa-button">Back</Link>
                <button type="submit" className="pa-button pa-button--primary" disabled={saving}>
                  {saving ? "Saving…" : productId ? "Save changes" : "Create product"}
                </button>
              </div>
            </div>
          </form>

          <div className="pa-card pa-section">
            <div className="pa-card-head">
              <h2>Sizes and colours</h2>
              {product && <span>{product.variants.length} variants</span>}
            </div>
            {sectionsBlocked ? (
              <p className="pa-hint">Save the product first, then add its sizes and colours here.</p>
            ) : (
              <div className="pa-form-body">
                {product.variants.length > 0 && (
                  <div className="pa-table-wrap">
                    <table className="pa-table">
                      <thead>
                        <tr>
                          <th>Colour</th>
                          <th>Size</th>
                          <th>SKU</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {product.variants.map((variant) => (
                          <tr key={variant.id}>
                            <td>
                              <span className="pa-swatch" style={{ background: variant.color_hex }} aria-hidden="true" />
                              <strong className="pa-swatch-name">{variant.color_name}</strong>
                            </td>
                            <td>{variant.size}</td>
                            <td>{variant.sku}</td>
                            <td>
                              <span className={`pa-tag ${variant.is_active ? "pa-tag--on" : "pa-tag--off"}`}>
                                {variant.is_active ? "Active" : "Disabled"}
                              </span>
                            </td>
                            <td className="pa-actions">
                              <button type="button" className="pa-button pa-button--small" onClick={() => toggleVariant(variant)}>
                                {variant.is_active ? "Disable" : "Enable"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="pa-field">
                  <span>Add sizes</span>
                  <div className="pa-chips" role="group" aria-label="Sizes">
                    {SIZE_OPTIONS.map((size) => (
                      <label key={size} className="pa-chip">
                        <input type="checkbox" checked={pickSizes.includes(size)} onChange={() => setPickSizes((list) => toggleIn(list, size))} />
                        <span>{size}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="pa-field">
                  <span>Add colours</span>
                  {colors.length === 0 ? (
                    <p className="pa-hint">No colours yet. <Link to="../../colors">Add a colour first.</Link></p>
                  ) : (
                    <div className="pa-chips" role="group" aria-label="Colours">
                      {colors.map((color) => (
                        <label key={color.id} className="pa-chip">
                          <input type="checkbox" checked={pickColors.includes(color.id)} onChange={() => setPickColors((list) => toggleIn(list, color.id))} />
                          <span>
                            <i className="pa-dot" style={{ background: color.hex }} aria-hidden="true" />
                            {color.name}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <div className="pa-form-actions">
                  <button
                    type="button"
                    className="pa-button pa-button--primary"
                    disabled={addingVariants || !pickSizes.length || !pickColors.length}
                    onClick={addVariants}
                  >
                    {addingVariants ? "Adding…" : "Add selected sizes and colours"}
                  </button>
                </div>
                <p className="pa-hint">Every chosen size is added in every chosen colour. Combinations that already exist are skipped. Stock is added by the inventory team.</p>
              </div>
            )}
          </div>

          <div className="pa-card pa-section">
            <div className="pa-card-head">
              <h2>Photos</h2>
              {product && <span>{product.images.length} photos</span>}
            </div>
            {sectionsBlocked ? (
              <p className="pa-hint">Save the product first, then upload its photos here.</p>
            ) : (
              <div className="pa-form-body">
                {product.images.length > 0 && (
                  <div className="pa-photo-grid">
                    {product.images.map((image) => (
                      <figure className="pa-photo" key={image.id}>
                        <img src={image.url} alt={image.alt_text || product.name} />
                        <figcaption>
                          {image.is_primary ? (
                            <span className="pa-tag pa-tag--on">Main photo</span>
                          ) : (
                            <button type="button" className="pa-button pa-button--small" onClick={() => makeMain(image)}>Make main</button>
                          )}
                          {confirmingId === image.id ? (
                            <>
                              <button type="button" className="pa-button pa-button--small pa-button--danger" onClick={() => removePhoto(image)}>Confirm delete</button>
                              <button type="button" className="pa-button pa-button--small" onClick={() => setConfirmingId(null)}>Keep</button>
                            </>
                          ) : (
                            <button type="button" className="pa-button pa-button--small" onClick={() => setConfirmingId(image.id)}>Delete</button>
                          )}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}

                <div className="pa-field">
                  <span>Add photos</span>
                  <input
                    key={fileInputKey}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    aria-label="Choose photos"
                    onChange={(event) => setFiles(Array.from(event.target.files))}
                  />
                </div>
                <div className="pa-form-actions">
                  <button type="button" className="pa-button pa-button--primary" disabled={uploading || !files.length} onClick={uploadPhotos}>
                    {uploading ? "Uploading…" : files.length ? `Upload ${files.length} photo${files.length === 1 ? "" : "s"}` : "Upload photos"}
                  </button>
                </div>
                <p className="pa-hint">JPG, PNG or WebP, up to 5 MB each and 8 at a time. The first photo becomes the main photo.</p>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}