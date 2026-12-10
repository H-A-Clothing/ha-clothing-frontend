import { useEffect, useState } from "react";
import {
  fetchSystemSettings,
  updateSystemSettingsSection,
} from "../../../api/system";
import "../admin.css";

const TABS = [
  { id: "store", label: "Store Information" },
  { id: "delivery", label: "Delivery & Shipping" },
  { id: "payment", label: "Payment Settings" },
  { id: "policies", label: "Store Policies" },
];

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState("store");
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchSystemSettings();
        if (mounted) setSettings(data);
      } catch (err) {
        if (mounted) setError(err.message || "Failed to load system settings");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  function updateField(section, field, value) {
    setSuccessMsg("");
    setError("");
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  }

  async function handleSaveSection(e) {
    e.preventDefault();
    if (!settings?.[activeTab]) return;

    setSaving(true);
    setError("");
    setSuccessMsg("");
    try {
      const result = await updateSystemSettingsSection(
        activeTab,
        settings[activeTab],
      );
      if (result?.settings) {
        setSettings(result.settings);
      }
      const tabTitle = TABS.find((t) => t.id === activeTab)?.label || activeTab;
      setSuccessMsg(
        `${tabTitle} saved successfully and recorded in the Audit Log.`,
      );
    } catch (err) {
      setError(err.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="m8-admin-page">
      <header className="m8-page-header">
        <div>
          <p className="m8-eyebrow">System Configuration</p>
          <h1 className="m8-title">
            Store, Delivery, Payment &amp; Policy Settings
          </h1>
          <p className="m8-subtitle">
            Manage H&amp;A Clothing storefront details, shipping rates, payment
            options, and policies.
          </p>
        </div>
      </header>

      <div className="m8-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`m8-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => {
              setActiveTab(tab.id);
              setError("");
              setSuccessMsg("");
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div className="m8-alert error">{error}</div>}
      {successMsg && <div className="m8-alert success">{successMsg}</div>}

      {loading || !settings ? (
        <p>Loading system configuration...</p>
      ) : (
        <form onSubmit={handleSaveSection} className="m8-card">
          {activeTab === "store" && (
            <div style={{ display: "grid", gap: "18px" }}>
              <h2 className="m8-card-title">
                Store Information &amp; Contact Details
              </h2>
              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="store-name">
                    Store Name
                  </label>
                  <input
                    id="store-name"
                    className="m8-input"
                    value={settings.store.storeName || ""}
                    onChange={(e) =>
                      updateField("store", "storeName", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="store-tagline">
                    Tagline
                  </label>
                  <input
                    id="store-tagline"
                    className="m8-input"
                    value={settings.store.tagline || ""}
                    onChange={(e) =>
                      updateField("store", "tagline", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="store-email">
                    Support Email
                  </label>
                  <input
                    id="store-email"
                    type="email"
                    className="m8-input"
                    value={settings.store.supportEmail || ""}
                    onChange={(e) =>
                      updateField("store", "supportEmail", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="store-whatsapp">
                    WhatsApp Number
                  </label>
                  <input
                    id="store-whatsapp"
                    className="m8-input"
                    value={settings.store.whatsapp || ""}
                    onChange={(e) =>
                      updateField("store", "whatsapp", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="store-phone">
                    Store Phone
                  </label>
                  <input
                    id="store-phone"
                    className="m8-input"
                    value={settings.store.phone || ""}
                    onChange={(e) =>
                      updateField("store", "phone", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="store-hours">
                    Business Hours
                  </label>
                  <input
                    id="store-hours"
                    className="m8-input"
                    value={settings.store.businessHours || ""}
                    onChange={(e) =>
                      updateField("store", "businessHours", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="store-address">
                    Flagship Store Address
                  </label>
                  <input
                    id="store-address"
                    className="m8-input"
                    value={settings.store.address || ""}
                    onChange={(e) =>
                      updateField("store", "address", e.target.value)
                    }
                    required
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="store-currency">
                    Default Currency
                  </label>
                  <input
                    id="store-currency"
                    className="m8-input"
                    value={settings.store.currency || "LKR"}
                    onChange={(e) =>
                      updateField("store", "currency", e.target.value)
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "delivery" && (
            <div style={{ display: "grid", gap: "18px" }}>
              <h2 className="m8-card-title">
                Delivery &amp; Shipping Configuration
              </h2>
              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="del-standard">
                    Standard Delivery Fee (LKR)
                  </label>
                  <input
                    id="del-standard"
                    type="number"
                    min="0"
                    className="m8-input"
                    value={settings.delivery.standardFee ?? 0}
                    onChange={(e) =>
                      updateField(
                        "delivery",
                        "standardFee",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="del-express">
                    Express Delivery Fee (LKR)
                  </label>
                  <input
                    id="del-express"
                    type="number"
                    min="0"
                    className="m8-input"
                    value={settings.delivery.expressFee ?? 0}
                    onChange={(e) =>
                      updateField(
                        "delivery",
                        "expressFee",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
              </div>

              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="del-threshold">
                    Free Shipping Minimum Order (LKR)
                  </label>
                  <input
                    id="del-threshold"
                    type="number"
                    min="0"
                    className="m8-input"
                    value={settings.delivery.freeShippingThreshold ?? 0}
                    onChange={(e) =>
                      updateField(
                        "delivery",
                        "freeShippingThreshold",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="del-std-days">
                    Estimated Standard Delivery Window
                  </label>
                  <input
                    id="del-std-days"
                    className="m8-input"
                    value={settings.delivery.estimatedStandardDays || ""}
                    onChange={(e) =>
                      updateField(
                        "delivery",
                        "estimatedStandardDays",
                        e.target.value,
                      )
                    }
                  />
                </div>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "14px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(settings.delivery.islandwideDelivery)}
                  onChange={(e) =>
                    updateField(
                      "delivery",
                      "islandwideDelivery",
                      e.target.checked,
                    )
                  }
                />
                <span>Enable Islandwide Delivery across Sri Lanka</span>
              </label>

              <div>
                <label className="m8-label" htmlFor="del-notes">
                  Dispatch &amp; Courier Notes
                </label>
                <textarea
                  id="del-notes"
                  rows="3"
                  className="m8-input"
                  value={settings.delivery.deliveryNotes || ""}
                  onChange={(e) =>
                    updateField("delivery", "deliveryNotes", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "payment" && (
            <div style={{ display: "grid", gap: "18px" }}>
              <h2 className="m8-card-title">
                Payment Gateways &amp; Checkout Options
              </h2>

              <div style={{ display: "grid", gap: "12px" }}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(settings.payment.payhereEnabled)}
                    onChange={(e) =>
                      updateField("payment", "payhereEnabled", e.target.checked)
                    }
                  />
                  <span>
                    Enable PayHere Online Payments (Local LKR Cards &amp; Mobile
                    Wallets)
                  </span>
                </label>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(settings.payment.stripeEnabled)}
                    onChange={(e) =>
                      updateField("payment", "stripeEnabled", e.target.checked)
                    }
                  />
                  <span>Enable Stripe International Card Checkout</span>
                </label>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(settings.payment.codEnabled)}
                    onChange={(e) =>
                      updateField("payment", "codEnabled", e.target.checked)
                    }
                  />
                  <span>Enable Cash on Delivery (COD)</span>
                </label>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    fontSize: "14px",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(settings.payment.bankTransferEnabled)}
                    onChange={(e) =>
                      updateField(
                        "payment",
                        "bankTransferEnabled",
                        e.target.checked,
                      )
                    }
                  />
                  <span>Enable Direct Bank Transfer</span>
                </label>
              </div>

              <div className="m8-grid-2">
                <div>
                  <label className="m8-label" htmlFor="pay-cod-max">
                    Maximum Order Limit for COD (LKR)
                  </label>
                  <input
                    id="pay-cod-max"
                    type="number"
                    min="0"
                    className="m8-input"
                    value={settings.payment.codMaxOrderAmount ?? 0}
                    onChange={(e) =>
                      updateField(
                        "payment",
                        "codMaxOrderAmount",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
                <div>
                  <label className="m8-label" htmlFor="pay-tax">
                    Tax Rate (%)
                  </label>
                  <input
                    id="pay-tax"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="m8-input"
                    value={settings.payment.taxRatePercent ?? 0}
                    onChange={(e) =>
                      updateField(
                        "payment",
                        "taxRatePercent",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
              </div>

              <div>
                <label className="m8-label" htmlFor="pay-bank-details">
                  Bank Transfer Account Instructions
                </label>
                <textarea
                  id="pay-bank-details"
                  rows="2"
                  className="m8-input"
                  value={settings.payment.bankDetails || ""}
                  onChange={(e) =>
                    updateField("payment", "bankDetails", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "policies" && (
            <div style={{ display: "grid", gap: "18px" }}>
              <h2 className="m8-card-title">Customer Store Policies</h2>

              <div style={{ maxWidth: "260px" }}>
                <label className="m8-label" htmlFor="pol-days">
                  Return &amp; Exchange Window (Days)
                </label>
                <input
                  id="pol-days"
                  type="number"
                  min="0"
                  max="365"
                  className="m8-input"
                  value={settings.policies.returnWindowDays ?? 14}
                  onChange={(e) =>
                    updateField(
                      "policies",
                      "returnWindowDays",
                      Number(e.target.value),
                    )
                  }
                />
              </div>

              <div>
                <label className="m8-label" htmlFor="pol-return">
                  Return &amp; Exchange Policy
                </label>
                <textarea
                  id="pol-return"
                  rows="3"
                  className="m8-input"
                  value={settings.policies.returnPolicy || ""}
                  onChange={(e) =>
                    updateField("policies", "returnPolicy", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="m8-label" htmlFor="pol-shipping">
                  Shipping &amp; Delivery Policy
                </label>
                <textarea
                  id="pol-shipping"
                  rows="3"
                  className="m8-input"
                  value={settings.policies.shippingPolicy || ""}
                  onChange={(e) =>
                    updateField("policies", "shippingPolicy", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="m8-label" htmlFor="pol-privacy">
                  Privacy Policy
                </label>
                <textarea
                  id="pol-privacy"
                  rows="3"
                  className="m8-input"
                  value={settings.policies.privacyPolicy || ""}
                  onChange={(e) =>
                    updateField("policies", "privacyPolicy", e.target.value)
                  }
                />
              </div>

              <div>
                <label className="m8-label" htmlFor="pol-terms">
                  Terms of Service
                </label>
                <textarea
                  id="pol-terms"
                  rows="3"
                  className="m8-input"
                  value={settings.policies.termsOfService || ""}
                  onChange={(e) =>
                    updateField("policies", "termsOfService", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: "24px",
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <button type="submit" className="m8-btn-primary" disabled={saving}>
              {saving ? "Saving Changes..." : "Save Configuration"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
