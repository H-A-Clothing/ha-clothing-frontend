import { useEffect } from "react";
import Icon from "../../../components/Icon";
import SizeGuideTable from "./SizeGuideTable";

// Shows the size guide for only the products passed in:
// one product on the product and wishlist pages, the visible products on a category page.
export default function SizeGuideModal({ open, onClose, products = [] }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const single = products.length === 1 ? products[0] : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal card${single ? "" : " modal--wide"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="size-guide-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal__head">
          <div>
            <span className="eyebrow">{single ? single.name : "Fit & Measurements"}</span>
            <h2 id="size-guide-title">
              Size <em>Guide</em>
            </h2>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <SizeGuideTable products={products} />
      </div>
    </div>
  );
}
