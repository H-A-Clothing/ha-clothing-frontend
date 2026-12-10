import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Icon from "../../../components/Icon";
import { USE_MOCKS } from "../../../utils/constants";
import { listInventory, listLowStockAlerts } from "../../../api/inventory";
import { resetMockInventoryState } from "../../../api/mocks/inventory.mock";
import "../../admin/admin.css";
import "../inventory.css";
import InventoryOverviewTab from "../components/InventoryOverviewTab";
import StockMovementsTab from "../components/StockMovementsTab";
import LowStockAlertsTab from "../components/LowStockAlertsTab";
import SuppliersTab from "../components/SuppliersTab";
import PurchaseOrdersTab from "../components/PurchaseOrdersTab";
import ValuationReportTab from "../components/ValuationReportTab";

const TABS = [
  { id: "overview", label: "Overview & Stock" },
  { id: "movements", label: "Stock Movements" },
  { id: "alerts", label: "Low-Stock Alerts" },
  { id: "suppliers", label: "Suppliers" },
  { id: "purchase-orders", label: "Purchase Orders" },
  { id: "valuation", label: "Valuation Report" },
];

export default function InventoryPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pathSegment = pathname.split("/").filter(Boolean).pop();
  const requestedTab = TABS.some((t) => t.id === pathSegment)
    ? pathSegment
    : searchParams.get("tab");
  const activeTab = TABS.some((t) => t.id === requestedTab) ? requestedTab : "overview";

  const [filters, setFilters] = useState({ search: "", category: "", status: "" });
  const [inventoryData, setInventoryData] = useState({
    items: [],
    summary: { totalSkus: 0, totalOnHand: 0, totalReserved: 0, totalAvailable: 0, totalValuation: 0, alertCount: 0 },
    categories: [],
  });
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadToken, setReloadToken] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [preselectedVariantId, setPreselectedVariantId] = useState(null);
  const [reorderDraftVariant, setReorderDraftVariant] = useState(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const [overview, alertRows] = await Promise.all([
        listInventory(filters),
        listLowStockAlerts(),
      ]);
      setInventoryData({
        items: overview?.items ?? [],
        summary: overview?.summary ?? {
          totalSkus: 0,
          totalOnHand: 0,
          totalReserved: 0,
          totalAvailable: 0,
          totalValuation: 0,
          alertCount: 0,
        },
        categories: overview?.categories ?? [],
      });
      setAlerts(Array.isArray(alertRows) ? alertRows : []);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load inventory data.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory, reloadToken]);

  function selectTab(tabId) {
    setNotice("");
    setError("");
    navigate(tabId);
  }

  async function refreshAll() {
    setReloadToken((n) => n + 1);
  }

  function handleQuickAdjust(item) {
    setPreselectedVariantId(item.variantId);
    selectTab("overview");
  }

  function handleQuickReorder(item) {
    setReorderDraftVariant(item);
    selectTab("purchase-orders");
  }

  function handleResetSampleData() {
    resetMockInventoryState();
    setNotice("Sample inventory and procurement data restored.");
    setError("");
    refreshAll();
  }

  return (
    <section className="m8-admin-page m5-inv-page">
      <header className="m8-page-header">
        <div>
          <p className="m8-eyebrow">Member 5 · Operations</p>
          <h1 className="m8-title">Inventory &amp; Procurement</h1>
          <p className="m8-subtitle">
            Manage variant stock levels, movement history, low-stock alerts, suppliers, purchase orders, and valuation.
          </p>
        </div>
        <div className="m5-header-actions">
          {USE_MOCKS && (
            <button
              type="button"
              className="m5-btn-secondary"
              onClick={handleResetSampleData}
              title="Reset local sample inventory state"
            >
              Reset Sample Data
            </button>
          )}
          <button
            type="button"
            className="m8-btn-primary"
            onClick={() => selectTab("purchase-orders")}
          >
            <Icon name="truck" size={15} /> Purchase Orders
          </button>
        </div>
      </header>

      <nav className="m5-tabs-wrap" aria-label="Inventory sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`m8-tab${activeTab === tab.id ? " active" : ""}`}
            onClick={() => selectTab(tab.id)}
          >
            {tab.label}
            {tab.id === "alerts" && alerts.length > 0 && (
              <span className="m5-tab-count">{alerts.length}</span>
            )}
          </button>
        ))}
      </nav>

      {error && <div className="m8-alert error" role="alert">{error}</div>}
      {notice && <div className="m8-alert success" role="status">{notice}</div>}

      {activeTab === "overview" && (
        <InventoryOverviewTab
          items={inventoryData.items}
          summary={inventoryData.summary}
          categories={inventoryData.categories}
          filters={filters}
          onFiltersChange={setFilters}
          loading={loading}
          preselectedVariantId={preselectedVariantId}
          onClearPreselect={() => setPreselectedVariantId(null)}
          onUpdated={refreshAll}
          onQuickReorder={handleQuickReorder}
          onNotice={setNotice}
          onError={setError}
        />
      )}

      {activeTab === "movements" && <StockMovementsTab reloadToken={reloadToken} />}

      {activeTab === "alerts" && (
        <LowStockAlertsTab
          alerts={alerts}
          loading={loading}
          onAdjustVariant={handleQuickAdjust}
          onReorderVariant={handleQuickReorder}
        />
      )}

      {activeTab === "suppliers" && (
        <SuppliersTab onNotice={setNotice} onError={setError} />
      )}

      {activeTab === "purchase-orders" && (
        <PurchaseOrdersTab
          inventoryItems={inventoryData.items}
          reorderDraftVariant={reorderDraftVariant}
          onClearReorderDraft={() => setReorderDraftVariant(null)}
          onStockChanged={refreshAll}
          onNotice={setNotice}
          onError={setError}
        />
      )}

      {activeTab === "valuation" && <ValuationReportTab reloadToken={reloadToken} />}
      <Outlet />
    </section>
  );
}
