import { useState, useEffect, useCallback } from "react";

const ITEMS = [
  { id: "item1", name: "Screen Cleaner", color: "#FF6B2B" },
  { id: "item2", name: "Bib Aprons", color: "#1A3C5E" },
  { id: "item3", name: "Drink Bottles", color: "#FF6B2B" },
  { id: "item4", name: "Reversible Bucket Hats", color: "#1A3C5E" },
  { id: "item5", name: "Cooling Towel", color: "#FF6B2B" },
  { id: "item6", name: "Notebook", color: "#1A3C5E" },
];

const INITIAL_STOCK = {
  item1: 260,
  item2: 260,
  item3: 258,
  item4: 260,
  item5: 260,
  item6: 260,
};
const STORAGE_KEY = "merch-tracker-state";
const LOG_KEY = "merch-tracker-log";
const ADMIN_KEY = "merch-tracker-admin";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap');

  :root {
    --navy: #0D2340;
    --navy-mid: #1A3C5E;
    --orange: #FF6B2B;
    --orange-light: #FF8C5A;
    --white: #FFFFFF;
    --off-white: #F5F6F8;
    --gray-100: #EEF0F4;
    --gray-200: #D8DCE5;
    --gray-400: #8A94A6;
    --gray-600: #4A5568;
    --text: #0D2340;
    --success: #00A878;
    --danger: #E53E3E;
    --warning: #DD6B20;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: var(--off-white);
    color: var(--text);
    min-height: 100vh;
  }

  .topbar {
    background: var(--navy);
    padding: 0 32px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 60px;
    position: sticky;
    top: 0;
    z-index: 100;
    box-shadow: 0 2px 12px rgba(13,35,64,0.15);
  }

  .logo { display: flex; align-items: center; gap: 10px; }

  .logo-mark {
    width: 32px; height: 32px;
    background: var(--orange);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-weight: 700; color: white; font-size: 0.9rem; letter-spacing: -1px;
  }

  .logo-text { color: white; font-size: 1rem; font-weight: 600; letter-spacing: -0.3px; }
  .logo-text span { color: var(--orange); }

  .live-badge {
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(0,168,120,0.15); border: 1px solid rgba(0,168,120,0.3);
    border-radius: 20px; padding: 4px 12px; font-size: 0.7rem;
    color: #4dd9b0; font-weight: 500; letter-spacing: 0.5px;
  }

  .live-dot {
    width: 6px; height: 6px; background: #00A878; border-radius: 50%;
    animation: pulse 1.5s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.8); }
  }

  .app { max-width: 1140px; margin: 0 auto; padding: 32px 24px; }

  .page-header { margin-bottom: 32px; }

  .page-header h1 {
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 700; color: var(--navy);
    letter-spacing: -0.5px; line-height: 1.2;
  }

  .summary-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; }

  .summary-card {
    background: var(--white); border: 1px solid var(--gray-200);
    border-radius: 12px; padding: 20px 24px;
    display: flex; align-items: center; gap: 16px;
    box-shadow: 0 1px 4px rgba(13,35,64,0.06);
  }

  .summary-icon {
    width: 44px; height: 44px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.2rem; flex-shrink: 0;
  }

  .summary-icon.blue { background: rgba(26,60,94,0.1); }
  .summary-icon.orange { background: rgba(255,107,43,0.1); }
  .summary-icon.green { background: rgba(0,168,120,0.1); }

  .summary-num { font-size: 1.7rem; font-weight: 700; color: var(--navy); line-height: 1; }
  .summary-label { font-size: 0.75rem; color: var(--gray-400); margin-top: 2px; font-weight: 500; }

  .mode-toggle {
    display: flex; gap: 4px;
    background: var(--white); border: 1px solid var(--gray-200);
    border-radius: 10px; padding: 4px; margin-bottom: 24px;
    width: fit-content; box-shadow: 0 1px 4px rgba(13,35,64,0.06);
  }

  .mode-btn {
    background: transparent; border: none; color: var(--gray-400);
    padding: 8px 20px; border-radius: 7px; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.85rem;
    font-weight: 500; transition: all 0.15s;
  }

  .mode-btn.active { background: var(--navy); color: white; font-weight: 600; }

  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; margin-bottom: 32px; }

  .card {
    background: var(--white); border: 1px solid var(--gray-200);
    border-radius: 14px; padding: 24px; position: relative; overflow: hidden;
    transition: box-shadow 0.2s, border-color 0.2s;
    box-shadow: 0 1px 4px rgba(13,35,64,0.06);
  }

  .card:hover { box-shadow: 0 4px 16px rgba(13,35,64,0.1); }

  .card-accent { position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 14px 14px 0 0; }

  .card-top { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }

  .item-name { font-size: 1.05rem; font-weight: 700; color: var(--navy); letter-spacing: -0.2px; }
  .item-id { font-size: 0.7rem; color: var(--gray-400); font-family: 'DM Mono', monospace; margin-top: 1px; }

  .stock-display { margin-bottom: 20px; }
  .stock-label { font-size: 0.72rem; color: var(--gray-400); text-transform: uppercase; letter-spacing: 0.8px; font-weight: 600; margin-bottom: 4px; }
  .stock-number { font-size: 2.4rem; font-weight: 700; line-height: 1; margin-bottom: 12px; }

  .stock-bar-track { height: 6px; background: var(--gray-100); border-radius: 6px; overflow: hidden; }
  .stock-bar-fill { height: 100%; border-radius: 6px; transition: width 0.4s ease; }

  .stock-meta { display: flex; justify-content: space-between; margin-top: 6px; font-size: 0.72rem; color: var(--gray-400); }

  .action-row {
    display: flex; gap: 8px; align-items: center;
    margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--gray-100);
  }

  .qty-input {
    width: 72px; flex-shrink: 0;
    background: var(--off-white); border: 1.5px solid var(--gray-200);
    border-radius: 8px; color: var(--navy);
    font-family: 'DM Mono', monospace; font-size: 0.9rem; font-weight: 500;
    padding: 8px 10px; text-align: center;
  }

  .qty-input:focus { outline: none; border-color: var(--navy-mid); }

  .name-input {
    flex: 1; min-width: 0;
    background: var(--off-white); border: 1.5px solid var(--gray-200);
    border-radius: 8px; color: var(--navy);
    font-family: 'DM Sans', sans-serif; font-size: 0.85rem; padding: 8px 12px;
  }

  .name-input::placeholder { color: var(--gray-400); }
  .name-input:focus { outline: none; border-color: var(--navy-mid); }

  .btn {
    border: none; border-radius: 8px; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 0.82rem; font-weight: 600;
    padding: 8px 16px; transition: all 0.15s; white-space: nowrap; flex-shrink: 0;
  }

  .btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .btn-take { background: var(--orange); color: white; }
  .btn-take:hover:not(:disabled) { background: var(--orange-light); }
  .btn-admin { background: var(--navy); color: white; }
  .btn-admin:hover { background: var(--navy-mid); }
  .btn-danger { background: rgba(229,62,62,0.1); color: var(--danger); border: 1px solid rgba(229,62,62,0.25); }
  .btn-danger:hover { background: rgba(229,62,62,0.18); }

  .badge {
    display: inline-flex; align-items: center; gap: 4px;
    border-radius: 6px; font-size: 0.7rem; font-weight: 600;
    padding: 3px 8px; margin-top: 10px;
  }

  .badge-warning { background: rgba(221,107,32,0.1); color: var(--warning); border: 1px solid rgba(221,107,32,0.2); }
  .badge-danger { background: rgba(229,62,62,0.08); color: var(--danger); border: 1px solid rgba(229,62,62,0.2); }

  .section-title {
    font-size: 0.72rem; font-weight: 700; letter-spacing: 1.5px;
    text-transform: uppercase; color: var(--gray-400);
    margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid var(--gray-200);
  }

  .admin-controls {
    background: var(--white); border: 1px solid var(--gray-200);
    border-radius: 14px; padding: 24px; margin-bottom: 28px;
    box-shadow: 0 1px 4px rgba(13,35,64,0.06);
  }

  .admin-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }

  .admin-select {
    background: var(--off-white); border: 1.5px solid var(--gray-200);
    border-radius: 8px; color: var(--navy);
    font-family: 'DM Sans', sans-serif; font-size: 0.85rem; padding: 8px 12px;
    flex: 1; min-width: 140px;
  }

  .admin-select:focus { outline: none; border-color: var(--navy-mid); }

  .log-container {
    background: var(--white); border: 1px solid var(--gray-200);
    border-radius: 14px; padding: 8px 20px; max-height: 360px; overflow-y: auto;
    box-shadow: 0 1px 4px rgba(13,35,64,0.06);
  }

  .log-container::-webkit-scrollbar { width: 4px; }
  .log-container::-webkit-scrollbar-track { background: transparent; }
  .log-container::-webkit-scrollbar-thumb { background: var(--gray-200); border-radius: 4px; }

  .log-entry {
    display: flex; align-items: center; gap: 14px;
    padding: 12px 0; border-bottom: 1px solid var(--gray-100);
    animation: fadeIn 0.25s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-3px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .log-entry:last-child { border-bottom: none; }

  .log-type {
    width: 28px; height: 28px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
  }

  .log-type.take { background: rgba(255,107,43,0.1); color: var(--orange); }
  .log-type.add { background: rgba(0,168,120,0.1); color: var(--success); }
  .log-type.reset { background: rgba(13,35,64,0.08); color: var(--navy-mid); }

  .log-text { flex: 1; font-size: 0.82rem; color: var(--gray-600); line-height: 1.4; }
  .log-text strong { color: var(--navy); font-weight: 600; }
  .log-time { font-size: 0.7rem; color: var(--gray-400); font-family: 'DM Mono', monospace; white-space: nowrap; }

  .toast {
    position: fixed; bottom: 28px; right: 28px;
    background: var(--navy); border-radius: 10px; padding: 12px 20px;
    font-size: 0.82rem; color: white; font-weight: 500;
    z-index: 1000; animation: slideUp 0.25s ease;
    max-width: 300px; box-shadow: 0 8px 24px rgba(13,35,64,0.25);
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .empty-log { text-align: center; color: var(--gray-400); font-size: 0.82rem; padding: 32px; }

  /* ── Admin FAB ── */
  .admin-fab {
    position: fixed;
    bottom: 28px; right: 28px;
    width: 48px; height: 48px;
    background: var(--navy);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 12px;
    cursor: pointer;
    font-size: 1.1rem;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(13,35,64,0.25);
    z-index: 200;
    transition: transform 0.15s, box-shadow 0.15s;
  }

  .admin-fab:hover { transform: scale(1.07); box-shadow: 0 6px 22px rgba(13,35,64,0.35); }

  /* ── Admin Panel ── */
  .admin-panel {
    position: fixed;
    bottom: 88px; right: 28px;
    width: 420px;
    background: var(--white);
    border: 1px solid var(--gray-200);
    border-radius: 16px;
    box-shadow: 0 16px 48px rgba(13,35,64,0.16);
    z-index: 200;
    overflow: hidden;
    animation: panelSlideUp 0.22s ease;
  }

  @keyframes panelSlideUp {
    from { opacity: 0; transform: translateY(16px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .admin-panel-header {
    background: var(--navy);
    padding: 14px 18px;
    display: flex; align-items: center; gap: 12px;
  }

  .admin-panel-title {
    color: white; font-weight: 700; font-size: 0.9rem;
    display: flex; align-items: center; gap: 8px;
    flex-shrink: 0;
  }

  .admin-lock { font-size: 0.85rem; }

  .admin-panel-tabs {
    flex: 1;
    display: flex; gap: 4px; justify-content: center;
  }

  .admin-tab {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.6);
    border-radius: 6px; padding: 5px 14px;
    font-family: 'DM Sans', sans-serif; font-size: 0.78rem; font-weight: 500;
    cursor: pointer; transition: all 0.15s;
  }

  .admin-tab.active {
    background: var(--orange); border-color: var(--orange);
    color: white; font-weight: 600;
  }

  .admin-panel-close {
    background: rgba(255,255,255,0.1); border: none; color: white;
    width: 28px; height: 28px; border-radius: 8px; cursor: pointer;
    font-size: 0.9rem; display: flex; align-items: center; justify-content: center;
    transition: background 0.15s; flex-shrink: 0;
  }

  .admin-panel-close:hover { background: rgba(255,255,255,0.2); }

  .admin-panel-body { padding: 20px; }

  /* ── Password Modal ── */
  .password-overlay {
    position: fixed; inset: 0;
    background: rgba(13,35,64,0.5);
    backdrop-filter: blur(4px);
    z-index: 300;
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn 0.2s ease;
  }

  .password-modal {
    background: var(--white);
    border: 1px solid var(--gray-200);
    border-radius: 18px;
    padding: 32px 28px;
    width: 320px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(13,35,64,0.2);
    animation: modalPop 0.22s ease;
  }

  @keyframes modalPop {
    from { opacity: 0; transform: scale(0.94); }
    to { opacity: 1; transform: scale(1); }
  }

  .password-modal-icon { font-size: 2rem; margin-bottom: 12px; }

  .password-modal-title {
    font-size: 1.1rem; font-weight: 700; color: var(--navy);
    margin-bottom: 4px; letter-spacing: -0.3px;
  }

  .password-modal-sub { font-size: 0.82rem; color: var(--gray-400); margin-bottom: 20px; }

  .password-input {
    width: 100%;
    background: var(--off-white); border: 1.5px solid var(--gray-200);
    border-radius: 10px; color: var(--navy);
    font-family: 'DM Sans', sans-serif; font-size: 0.95rem;
    padding: 10px 14px; text-align: center; letter-spacing: 3px;
    margin-bottom: 8px;
  }

  .password-input:focus { outline: none; border-color: var(--navy-mid); }

  .password-error {
    font-size: 0.75rem; color: var(--danger);
    margin-bottom: 12px; font-weight: 500;
  }

  .password-modal-btns {
    display: flex; gap: 8px; margin-top: 16px;
  }

  .password-modal-btns .btn { flex: 1; padding: 10px; }

  @media (max-width: 600px) {
    .admin-panel { width: calc(100vw - 32px); right: 16px; bottom: 84px; }
    .admin-fab { bottom: 20px; right: 20px; }
  }

  @media (max-width: 600px) {
    .summary-bar { grid-template-columns: 1fr 1fr; }
    .summary-bar .summary-card:last-child { grid-column: span 2; }
    .grid { grid-template-columns: 1fr; }
    .action-row { flex-wrap: wrap; }
    .topbar { padding: 0 16px; }
    .app { padding: 20px 16px; }
  }
`;

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(ts) {
  const d = new Date(ts);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return formatTime(ts);
  return (
    d.toLocaleDateString([], { month: "short", day: "numeric" }) +
    " " +
    formatTime(ts)
  );
}

const ADMIN_PASSWORD = "xplor2024";

function AdminPanel({
  stock,
  log,
  maxStock,
  initialStockRef,
  onAdminAction,
  onResetAll,
  onClose,
}) {
  const [adminTab, setAdminTab] = useState("controls");
  const [adminQty, setAdminQty] = useState("");
  const [adminItem, setAdminItem] = useState("item1");
  const [adminType, setAdminType] = useState("add");

  return (
    <div className="admin-panel">
      <div className="admin-panel-header">
        <div className="admin-panel-title">
          <span className="admin-lock">🔒</span>
          Admin Panel
        </div>
        <div className="admin-panel-tabs">
          <button
            className={`admin-tab ${adminTab === "controls" ? "active" : ""}`}
            onClick={() => setAdminTab("controls")}
          >
            Controls
          </button>
          <button
            className={`admin-tab ${adminTab === "log" ? "active" : ""}`}
            onClick={() => setAdminTab("log")}
          >
            Activity Log
          </button>
        </div>
        <button className="admin-panel-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="admin-panel-body">
        {adminTab === "controls" && (
          <>
            <div className="section-title">Stock Management</div>
            <div className="admin-row" style={{ marginBottom: 12 }}>
              <select
                className="admin-select"
                value={adminItem}
                onChange={(e) => setAdminItem(e.target.value)}
              >
                {ITEMS.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} — {stock[i.id]} left
                  </option>
                ))}
              </select>
            </div>
            <div className="admin-row">
              <select
                className="admin-select"
                style={{ flex: "0 0 auto", minWidth: 120 }}
                value={adminType}
                onChange={(e) => setAdminType(e.target.value)}
              >
                <option value="add">Add Stock</option>
                <option value="remove">Remove</option>
                <option value="set">Set To</option>
              </select>
              <input
                className="qty-input"
                type="number"
                min="1"
                placeholder="Qty"
                value={adminQty}
                onChange={(e) => setAdminQty(e.target.value)}
                style={{ flex: "0 0 80px" }}
              />
              <button
                className="btn btn-admin"
                onClick={() => {
                  onAdminAction(adminItem, adminType, adminQty);
                  setAdminQty("");
                }}
              >
                Apply
              </button>
            </div>
            <div
              style={{
                marginTop: 16,
                paddingTop: 16,
                borderTop: "1px solid var(--gray-100)",
              }}
            >
              <button
                className="btn btn-danger"
                style={{ width: "100%" }}
                onClick={onResetAll}
              >
                ↺ Reset All Stock to Initial Values
              </button>
            </div>
          </>
        )}

        {adminTab === "log" && (
          <>
            <div className="section-title">Activity Log</div>
            <div className="log-container" style={{ maxHeight: 340 }}>
              {log.length === 0 && (
                <div className="empty-log">No activity recorded yet</div>
              )}
              {log.map((entry) => (
                <div className="log-entry" key={entry.id}>
                  <div className={`log-type ${entry.type}`}>
                    {entry.type === "take"
                      ? "↓"
                      : entry.type === "add"
                      ? "↑"
                      : "↺"}
                  </div>
                  <div className="log-text">
                    {entry.type === "reset" ? (
                      <>
                        <strong>Admin</strong> reset all stock
                      </>
                    ) : (
                      <>
                        <strong>{entry.name}</strong>{" "}
                        {entry.type === "take"
                          ? "took"
                          : entry.adminAction === "set"
                          ? "set"
                          : "added"}{" "}
                        <strong>
                          {entry.qty}x {entry.itemName}
                        </strong>
                      </>
                    )}
                  </div>
                  <div className="log-time">{formatDate(entry.ts)}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AdminButton({ onClick }) {
  return (
    <button className="admin-fab" onClick={onClick} title="Admin Panel">
      🔒
    </button>
  );
}

export default function MerchTracker() {
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [log, setLog] = useState([]);
  const [toast, setToast] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [names, setNames] = useState({});
  const [initialStockRef] = useState(INITIAL_STOCK);
  const [maxStock, setMaxStock] = useState(INITIAL_STOCK);

  // Admin panel state
  const [adminOpen, setAdminOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);

  const loadState = useCallback(async () => {
    try {
      const stockRes = await window.storage.get(STORAGE_KEY);
      if (stockRes) setStock(JSON.parse(stockRes.value));
      const logRes = await window.storage.get(LOG_KEY);
      if (logRes) setLog(JSON.parse(logRes.value));
      const maxRes = await window.storage.get(ADMIN_KEY);
      if (maxRes) setMaxStock(JSON.parse(maxRes.value));
    } catch (e) {}
  }, []);

  useEffect(() => {
    loadState();
    const interval = setInterval(loadState, 3000);
    return () => clearInterval(interval);
  }, [loadState]);

  const saveState = async (newStock, newLog, newMax) => {
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(newStock), true);
      await window.storage.set(LOG_KEY, JSON.stringify(newLog), true);
      if (newMax)
        await window.storage.set(ADMIN_KEY, JSON.stringify(newMax), true);
    } catch (e) {}
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAdminFabClick = () => {
    if (authenticated) {
      setAdminOpen((o) => !o);
    } else {
      setShowPasswordPrompt(true);
      setPasswordInput("");
      setPasswordError(false);
    }
  };

  const handlePasswordSubmit = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setShowPasswordPrompt(false);
      setAdminOpen(true);
      setPasswordError(false);
    } else {
      setPasswordError(true);
      setPasswordInput("");
    }
  };

  const handleTake = async (itemId) => {
    const qty = parseInt(quantities[itemId]) || 1;
    const name = names[itemId]?.trim() || "Anonymous";
    const item = ITEMS.find((i) => i.id === itemId);
    if (qty <= 0) return showToast("Enter a valid quantity");
    if (stock[itemId] < qty)
      return showToast(`Not enough ${item.name} in stock!`);
    const newStock = { ...stock, [itemId]: stock[itemId] - qty };
    const entry = {
      id: Date.now(),
      type: "take",
      itemId,
      itemName: item.name,
      qty,
      name,
      ts: Date.now(),
    };
    const newLog = [entry, ...log].slice(0, 100);
    setStock(newStock);
    setLog(newLog);
    setQuantities((q) => ({ ...q, [itemId]: "" }));
    setNames((n) => ({ ...n, [itemId]: "" }));
    await saveState(newStock, newLog);
    showToast(`✓ ${name} took ${qty}x ${item.name}`);
  };

  const handleAdminAction = async (adminItem, adminType, adminQty) => {
    const qty = parseInt(adminQty);
    if (!qty || qty <= 0) return showToast("Enter a valid quantity");
    const item = ITEMS.find((i) => i.id === adminItem);
    let newStock = { ...stock };
    let newMax = { ...maxStock };
    if (adminType === "add") {
      newStock[adminItem] = stock[adminItem] + qty;
      newMax[adminItem] = Math.max(newMax[adminItem], newStock[adminItem]);
    } else if (adminType === "remove") {
      if (stock[adminItem] < qty) return showToast("Not enough stock");
      newStock[adminItem] = stock[adminItem] - qty;
    } else if (adminType === "set") {
      newStock[adminItem] = qty;
      newMax[adminItem] = Math.max(newMax[adminItem], qty);
    }
    const entry = {
      id: Date.now(),
      type: adminType === "remove" ? "take" : "add",
      itemId: adminItem,
      itemName: item.name,
      qty,
      name: "ADMIN",
      ts: Date.now(),
      adminAction: adminType,
    };
    const newLog = [entry, ...log].slice(0, 100);
    setStock(newStock);
    setLog(newLog);
    setMaxStock(newMax);
    await saveState(newStock, newLog, newMax);
    showToast(`✓ Admin: ${adminType} ${qty}x ${item.name}`);
  };

  const handleResetAll = async () => {
    const newStock = { ...initialStockRef };
    const entry = {
      id: Date.now(),
      type: "reset",
      itemName: "ALL ITEMS",
      qty: 0,
      name: "ADMIN",
      ts: Date.now(),
    };
    const newLog = [entry, ...log].slice(0, 100);
    setStock(newStock);
    setLog(newLog);
    setMaxStock(initialStockRef);
    await saveState(newStock, newLog, initialStockRef);
    showToast("✓ All stock reset to initial values");
  };

  const totalStock = Object.values(stock).reduce((a, b) => a + b, 0);
  const totalTaken = log
    .filter((l) => l.type === "take")
    .reduce((a, b) => a + (b.qty || 0), 0);
  const totalTransactions = log.length;

  return (
    <>
      <style>{styles}</style>
      <div className="topbar">
        <div className="logo">
          <div className="logo-mark">X</div>
          <div className="logo-text">
            xplor <span>merch</span>
          </div>
        </div>
        <div className="live-badge">
          <div className="live-dot" />
          Live Sync
        </div>
      </div>

      <div className="app">
        <div className="page-header">
          <h1>Xplor Education Merch</h1>
        </div>

        <div className="summary-bar">
          <div className="summary-card">
            <div className="summary-icon blue">📦</div>
            <div>
              <div className="summary-num">{totalStock}</div>
              <div className="summary-label">Items In Stock</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon orange">📤</div>
            <div>
              <div className="summary-num">{totalTaken}</div>
              <div className="summary-label">Items Taken</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-icon green">✅</div>
            <div>
              <div className="summary-num">{totalTransactions}</div>
              <div className="summary-label">Transactions</div>
            </div>
          </div>
        </div>

        <div className="grid">
          {ITEMS.map((item) => {
            const currentStock = stock[item.id];
            const max = maxStock[item.id] || initialStockRef[item.id];
            const pct = Math.max(0, Math.min(100, (currentStock / max) * 100));
            const isLow =
              currentStock <= Math.ceil(max * 0.2) && currentStock > 0;
            const isEmpty = currentStock === 0;
            const barColor = isEmpty
              ? "#E53E3E"
              : isLow
              ? "#DD6B20"
              : item.color;
            return (
              <div className="card" key={item.id}>
                <div
                  className="card-accent"
                  style={{ background: isEmpty ? "#E53E3E" : item.color }}
                />
                <div className="card-top">
                  <div>
                    <div className="item-name">{item.name}</div>
                    <div className="item-id">{item.id}</div>
                  </div>
                </div>
                <div className="stock-display">
                  <div className="stock-label">Current Stock</div>
                  <div
                    className="stock-number"
                    style={{
                      color: isEmpty
                        ? "#E53E3E"
                        : isLow
                        ? "#DD6B20"
                        : "var(--navy)",
                    }}
                  >
                    {currentStock}
                  </div>
                  <div className="stock-bar-track">
                    <div
                      className="stock-bar-fill"
                      style={{ width: `${pct}%`, background: barColor }}
                    />
                  </div>
                  <div className="stock-meta">
                    <span>{pct.toFixed(0)}% remaining</span>
                    <span>of {max}</span>
                  </div>
                  {isLow && (
                    <span className="badge badge-warning">⚠ Low Stock</span>
                  )}
                  {isEmpty && (
                    <span className="badge badge-danger">✕ Out of Stock</span>
                  )}
                </div>
                <div className="action-row">
                  <input
                    className="qty-input"
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={quantities[item.id] || ""}
                    onChange={(e) =>
                      setQuantities((q) => ({
                        ...q,
                        [item.id]: e.target.value,
                      }))
                    }
                    disabled={isEmpty}
                  />
                  <input
                    className="name-input"
                    type="text"
                    placeholder="Your name..."
                    value={names[item.id] || ""}
                    onChange={(e) =>
                      setNames((n) => ({ ...n, [item.id]: e.target.value }))
                    }
                    disabled={isEmpty}
                  />
                  <button
                    className="btn btn-take"
                    onClick={() => handleTake(item.id)}
                    disabled={isEmpty}
                  >
                    Take
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Password prompt overlay */}
      {showPasswordPrompt && (
        <div
          className="password-overlay"
          onClick={() => setShowPasswordPrompt(false)}
        >
          <div className="password-modal" onClick={(e) => e.stopPropagation()}>
            <div className="password-modal-icon">🔒</div>
            <div className="password-modal-title">Admin Access</div>
            <div className="password-modal-sub">
              Enter the admin password to continue
            </div>
            <input
              className="password-input"
              type="password"
              placeholder="Password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setPasswordError(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
              autoFocus
            />
            {passwordError && (
              <div className="password-error">
                Incorrect password. Try again.
              </div>
            )}
            <div className="password-modal-btns">
              <button
                className="btn"
                style={{
                  background: "var(--gray-100)",
                  color: "var(--gray-600)",
                }}
                onClick={() => setShowPasswordPrompt(false)}
              >
                Cancel
              </button>
              <button className="btn btn-admin" onClick={handlePasswordSubmit}>
                Unlock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating admin button */}
      <AdminButton onClick={handleAdminFabClick} />

      {/* Admin panel */}
      {adminOpen && authenticated && (
        <AdminPanel
          stock={stock}
          log={log}
          maxStock={maxStock}
          initialStockRef={initialStockRef}
          onAdminAction={handleAdminAction}
          onResetAll={handleResetAll}
          onClose={() => setAdminOpen(false)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
