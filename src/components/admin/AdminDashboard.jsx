import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout, selectCurrentUser } from "../../Redux/slice/authSlice";
import {
  setActiveTab, selectActiveTab,
  // Users
  fetchUsers, blockUserThunk, unblockUserThunk,
  selectUsers, selectUsersLoading, selectUsersError,
  // Restaurants
  fetchAllRestaurants, deleteRestaurantThunk,
  selectRestaurants, selectRestaurantsLoading, selectRestaurantsError,
  // Orders
  fetchAllOrders,
  selectOrders, selectOrdersLoading, selectOrdersError,
  // Categories
  fetchCategories, createCategoryThunk, updateCategoryThunk, deleteCategoryThunk,
  selectCategories, selectCategoriesLoading, selectCategoriesError,
  // Analytics
  fetchAnalytics,
  selectAnalytics, selectAnalyticsLoading, selectAnalyticsError
} from "../../Redux/slice/adminSlice";

const T = {
  bg:        "#08080f",
  surface:   "#0f0f1a",
  card:      "#13131f",
  cardHover: "#17172a",
  border:    "rgba(255,255,255,0.07)",
  borderHov: "rgba(252,128,25,0.4)",
  orange:    "#FC8019",
  orangeD:   "#E8720D",
  red:       "#E23744",
  green:     "#22c55e",
  yellow:    "#f59e0b",
  blue:      "#3b82f6",
  text:      "#f0f0ff",
  muted:     "rgba(255,255,255,0.45)",
  dim:       "rgba(255,255,255,0.22)",
};

const css = {
  card: {
    background: T.card,
    border: `1px solid ${T.border}`,
    borderRadius: "16px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.04)",
    border: `1.5px solid rgba(255,255,255,0.09)`,
    color: T.text,
    fontSize: "0.875rem",
    outline: "none",
    fontFamily: "Inter, sans-serif",
    transition: "all 0.2s",
  },
  label: {
    fontSize: "0.8rem",
    color: T.muted,
    display: "block",
    marginBottom: "6px",
    fontWeight: 500,
  },
  btnPrimary: {
    padding: "10px 20px",
    borderRadius: "10px",
    background: `linear-gradient(135deg, ${T.orange}, ${T.red})`,
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "0.875rem",
    fontWeight: 600,
    fontFamily: "Inter, sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  btnGhost: {
    padding: "8px 14px",
    borderRadius: "8px",
    background: "rgba(255,255,255,0.05)",
    border: `1px solid ${T.border}`,
    color: T.muted,
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 500,
    fontFamily: "Inter, sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
  },
  btnDanger: {
    padding: "8px 14px",
    borderRadius: "8px",
    background: "rgba(226,55,68,0.1)",
    border: "1px solid rgba(226,55,68,0.3)",
    color: T.red,
    cursor: "pointer",
    fontSize: "0.8125rem",
    fontWeight: 500,
    fontFamily: "Inter, sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
  },
};

const Icons = {
  Analytics: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  Users: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  Restaurant: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>,
  Orders: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>,
  Categories: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
  Logout: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  Plus: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Edit: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  Close: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Check: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Flame: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 7 6 9 6 13a6 6 0 0012 0c0-4-3-6-6-11z" fill="white" opacity="0.9"/><path d="M12 8C10.5 11 9 12 9 14a3 3 0 006 0c0-2-1.5-3-3-6z" fill="white" opacity="0.5"/></svg>,
  Lock: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
  Unlock: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>,
};

/* Spinner */
const Spinner = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="3"/>
    <path d="M12 2a10 10 0 0110 10" stroke={T.orange} strokeWidth="3" strokeLinecap="round"/>
  </svg>
);

/* Stat card */
const StatCard = ({ icon, label, value, sub, color }) => (
  <div style={{ ...css.card, padding: "20px", display: "flex", alignItems: "flex-start", gap: "16px" }}>
    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: "0.75rem", color: T.muted, marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
      <p style={{ fontSize: "1.625rem", fontWeight: 800, color: T.text, lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: "0.75rem", color: T.dim, marginTop: "4px" }}>{sub}</p>}
    </div>
  </div>
);

/* Section header */
const SectionHeader = ({ title, subtitle, action }) => (
  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
    <div>
      <h2 style={{ fontSize: "1.375rem", fontWeight: 700, color: T.text, letterSpacing: "-0.02em", marginBottom: "4px" }}>{title}</h2>
      {subtitle && <p style={{ fontSize: "0.875rem", color: T.muted }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

/* Error box */
const ErrorBox = ({ msg }) => msg ? (
  <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(226,55,68,0.1)", border: "1px solid rgba(226,55,68,0.3)", color: "#ff6b7a", fontSize: "0.8125rem", marginBottom: "16px" }}>
    <span>⚠️ {msg}</span>
  </div>
) : null;

/* Modal */
const Modal = ({ open, onClose, title, children, width = "480px" }) => {
  if (!open) return null;
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: "20px", width: "100%", maxWidth: width, maxHeight: "90vh", overflowY: "auto", animation: "scaleIn 0.25s cubic-bezier(.22,.68,0,1.2) both" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: `1px solid ${T.border}` }}>
          <h3 style={{ fontSize: "1.125rem", fontWeight: 700, color: T.text }}>{title}</h3>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}`, color: T.muted, borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Close /></button>
        </div>
        <div style={{ padding: "24px" }}>{children}</div>
      </div>
    </div>
  );
};

/* Confirm Modal */
const ConfirmModal = ({ open, onClose, onConfirm, title, message, loading, danger }) => (
  <Modal open={open} onClose={onClose} title={title} width="400px">
    <p style={{ color: T.muted, fontSize: "0.9rem", marginBottom: "24px", lineHeight: 1.5 }}>{message}</p>
    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
      <button onClick={onClose} style={css.btnGhost}>Cancel</button>
      <button onClick={onConfirm} disabled={loading} style={danger ? { ...css.btnDanger, padding: "10px 20px" } : { ...css.btnPrimary, padding: "10px 20px" }}>
        {loading ? <Spinner size={16} /> : <Icons.Check />} Confirm
      </button>
    </div>
  </Modal>
);

// ── SUB-SECTIONS ─────────────────────────────────────────────────────────────

// 1. Platform Analytics
const AnalyticsTab = () => {
  const dispatch = useDispatch();
  const analytics = useSelector(selectAnalytics);
  const loading = useSelector(selectAnalyticsLoading);
  const error = useSelector(selectAnalyticsError);

  useEffect(() => { dispatch(fetchAnalytics()); }, []);

  if (loading) return <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>;
  if (!analytics) return <div style={{ textAlign: "center", color: T.muted, padding: "40px" }}><ErrorBox msg={error || "Failed to load analytics"} /></div>;

  const orderStats = analytics.orders?.byStatus || {};

  return (
    <div style={{ animation: "scaleIn 0.25s ease both" }}>
      <SectionHeader title="Platform Analytics" subtitle="Overall performance metrics of the Swiggy platform" />
      <ErrorBox msg={error} />

      {/* Grid Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px", marginBottom: "28px" }}>
        <StatCard icon={<Icons.Users />} label="Total Users" value={analytics.users?.total || 0} sub={`${analytics.users?.owners || 0} Owners | ${analytics.users?.customers || 0} Customers`} color={T.blue} />
        <StatCard icon={<Icons.Restaurant />} label="Restaurants" value={analytics.restaurantsCount || 0} sub="Registered outlets" color={T.orange} />
        <StatCard icon="🍔" label="Menu Items" value={analytics.foodItemsCount || 0} sub="Unique dishes" color={T.yellow} />
        <StatCard icon={<Icons.Orders />} label="Total Orders" value={analytics.orders?.total || 0} sub="All time orders" color={T.green} />
        <StatCard icon="💰" label="Gross Revenue" value={`₹${analytics.totalRevenue || 0}`} sub="Completed orders" color={T.green} />
      </div>

      {/* Status Breakdown */}
      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px" }}>Order Status Breakdown</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "12px" }}>
        {Object.entries(orderStats).map(([status, val]) => (
          <div key={status} style={{ ...css.card, padding: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: "0.85rem", color: T.muted }}>{status}</span>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: status === "Delivered" ? T.green : status === "Cancelled" ? T.red : T.orange }}>{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 2. User Management
const UsersTab = () => {
  const dispatch = useDispatch();
  const users = useSelector(selectUsers);
  const loading = useSelector(selectUsersLoading);
  const error = useSelector(selectUsersError);

  const [search, setSearch] = useState("");
  const [targetUser, setTargetUser] = useState(null); // { id, name, isBlocked }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { dispatch(fetchUsers()); }, []);

  const handleBlockToggle = async () => {
    setSubmitting(true);
    if (targetUser.isBlocked) {
      await dispatch(unblockUserThunk(targetUser.id));
    } else {
      await dispatch(blockUserThunk(targetUser.id));
    }
    setSubmitting(false);
    setTargetUser(null);
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ animation: "scaleIn 0.25s ease both" }}>
      <SectionHeader title="User Management" subtitle={`Oversight of ${users.length} users registered on the platform`} />
      <ErrorBox msg={error} />

      {/* Search Input */}
      <div style={{ marginBottom: "20px", maxWidth: "360px" }}>
        <input
          type="text"
          placeholder="Search by name, email, or role..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={css.input}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : filtered.length === 0 ? (
        <div style={{ ...css.card, padding: "40px", textAlign: "center" }}><p style={{ color: T.muted }}>No users found.</p></div>
      ) : (
        <div style={{ ...css.card, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}`, background: "rgba(255,255,255,0.02)" }}>
                {["Name", "Email", "Role", "Status", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontSize: "0.75rem", color: T.dim, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id} style={{ borderBottom: `1px solid rgba(255,255,255,0.04)`, transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "14px 20px", fontSize: "0.875rem", fontWeight: 600, color: T.text }}>{u.name}</td>
                  <td style={{ padding: "14px 20px", fontSize: "0.875rem", color: T.muted }}>{u.email}</td>
                  <td style={{ padding: "14px 20px", fontSize: "0.8rem" }}>
                    <span style={{ padding: "3px 8px", borderRadius: "99px", background: u.role === "admin" ? "rgba(59,130,246,0.15)" : u.role === "owner" ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.06)", color: u.role === "admin" ? T.blue : u.role === "owner" ? T.orange : T.muted, border: `1px solid ${u.role === "admin" ? "rgba(59,130,246,0.25)" : u.role === "owner" ? "rgba(245,158,11,0.25)" : "transparent"}` }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: "0.8rem" }}>
                    <span style={{ color: u.isBlocked ? T.red : T.green, fontWeight: 600 }}>
                      ● {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    {u.role !== "admin" && (
                      <button
                        onClick={() => setTargetUser({ id: u._id, name: u.name, isBlocked: u.isBlocked })}
                        style={u.isBlocked ? { ...css.btnGhost, color: T.green } : { ...css.btnDanger, padding: "6px 12px" }}
                      >
                        {u.isBlocked ? <Icons.Unlock /> : <Icons.Lock />} {u.isBlocked ? "Unblock" : "Block"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      {targetUser && (
        <ConfirmModal
          open={!!targetUser}
          onClose={() => setTargetUser(null)}
          onConfirm={handleBlockToggle}
          loading={submitting}
          danger={!targetUser.isBlocked}
          title={targetUser.isBlocked ? "Unblock User" : "Block User"}
          message={`Are you sure you want to ${targetUser.isBlocked ? "unblock" : "block"} user '${targetUser.name}'? ${targetUser.isBlocked ? "This user will regain access to their account." : "This user will be immediately restricted from accessing the application."}`}
        />
      )}
    </div>
  );
};

// 3. Restaurant Oversight
const RestaurantsTab = () => {
  const dispatch = useDispatch();
  const restaurants = useSelector(selectRestaurants);
  const loading = useSelector(selectRestaurantsLoading);
  const error = useSelector(selectRestaurantsError);

  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { dispatch(fetchAllRestaurants()); }, []);

  const handleDelete = async () => {
    setSubmitting(true);
    await dispatch(deleteRestaurantThunk(deleteId));
    setSubmitting(false);
    setDeleteId(null);
  };

  return (
    <div style={{ animation: "scaleIn 0.25s ease both" }}>
      <SectionHeader title="Restaurant Management" subtitle={`${restaurants.length} total outlets listed`} />
      <ErrorBox msg={error} />

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : restaurants.length === 0 ? (
        <div style={{ ...css.card, padding: "40px", textAlign: "center" }}><p style={{ color: T.muted }}>No restaurants listed.</p></div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "16px" }}>
          {restaurants.map(r => (
            <div key={r._id} style={{ ...css.card, display: "flex", overflow: "hidden", height: "140px" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = T.borderHov}
              onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
            >
              {/* Left thumbnail */}
              <div style={{ width: "110px", background: "linear-gradient(135deg, rgba(252,128,25,0.08), rgba(226,55,68,0.05))", flexShrink: 0 }}>
                {r.image ? (
                  <img src={r.image} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "2.5rem" }}>🏪</div>
                )}
              </div>

              {/* Right info */}
              <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
                <h4 style={{ fontWeight: 700, color: T.text, fontSize: "0.9375rem", marginBottom: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</h4>
                <p style={{ fontSize: "0.75rem", color: T.muted, marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>📍 {r.address}</p>
                <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "8px" }}>Owner: <span style={{ color: T.text }}>{r.owner?.name || "Unknown"}</span></p>
                
                {/* Actions */}
                <div style={{ marginTop: "auto", display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={() => setDeleteId(r._id)} style={{ ...css.btnDanger, padding: "5px 10px", fontSize: "0.75rem" }}>
                    <Icons.Trash /> Deregister
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <ConfirmModal
          open={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          loading={submitting}
          danger
          title="Deregister Restaurant"
          message="Are you sure you want to deregister this restaurant? Deregistering will permanently remove this outlet and delete all of its associated food items. This action is irreversible."
        />
      )}
    </div>
  );
};

// 4. Order Management
const OrdersTab = () => {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const loading = useSelector(selectOrdersLoading);
  const error = useSelector(selectOrdersError);

  const [filter, setFilter] = useState("All");

  useEffect(() => { dispatch(fetchAllOrders()); }, []);

  const filtered = filter === "All" ? orders : orders.filter(o => o.status === filter);

  return (
    <div style={{ animation: "scaleIn 0.25s ease both" }}>
      <SectionHeader title="Platform Orders" subtitle={`${orders.length} total platform orders`} />
      <ErrorBox msg={error} />

      {/* Filter Options */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", overflowX: "auto", scrollbarWidth: "none", paddingBottom: "10px" }}>
        {["All", "Pending", "Preparing", "Out for delivery", "Delivered", "Cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{
              padding: "6px 14px", borderRadius: "99px", fontSize: "0.8rem", fontWeight: 500, cursor: "pointer",
              border: `1px solid ${filter === s ? T.orange : T.border}`,
              background: filter === s ? "rgba(252,128,25,0.12)" : "rgba(255,255,255,0.03)",
              color: filter === s ? T.orange : T.muted,
              fontFamily: "Inter, sans-serif",
              transition: "all 0.2s",
              whiteSpace: "nowrap"
            }}
          >
            {s} ({s === "All" ? orders.length : orders.filter(o => o.status === s).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : filtered.length === 0 ? (
        <div style={{ ...css.card, padding: "40px", textAlign: "center" }}><p style={{ color: T.muted }}>No orders found.</p></div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.map(o => (
            <div key={o._id} style={{ ...css.card, padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `1px solid ${T.border}`, paddingBottom: "10px", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
                <div>
                  <span style={{ fontSize: "0.72rem", color: T.dim, fontFamily: "monospace" }}>#{o._id?.slice(-8).toUpperCase()}</span>
                  <span style={{ margin: "0 8px", fontSize: "0.72rem", color: T.dim }}>•</span>
                  <span style={{ fontSize: "0.72rem", color: T.dim }}>{new Date(o.createdAt).toLocaleString("en-IN")}</span>
                </div>
                <span style={{ padding: "3px 8px", borderRadius: "99px", fontSize: "0.7rem", fontWeight: 700, background: o.status === "Delivered" ? "rgba(34,197,94,0.12)" : o.status === "Cancelled" ? "rgba(226,55,68,0.12)" : "rgba(245,158,11,0.12)", color: o.status === "Delivered" ? T.green : o.status === "Cancelled" ? T.red : T.yellow }}>
                  {o.status}
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px" }}>
                <div>
                  <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>CUSTOMER</p>
                  <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>{o.customer?.name || "—"}</p>
                  <p style={{ fontSize: "0.75rem", color: T.muted }}>{o.customer?.email}</p>
                </div>
                <div>
                  <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>RESTAURANT</p>
                  <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>{o.restaurant?.name || "—"}</p>
                  <p style={{ fontSize: "0.75rem", color: T.muted }}>📍 {o.restaurant?.address}</p>
                </div>
                <div>
                  <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "4px" }}>ITEMS</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                    {o.items?.map((item, idx) => (
                      <span key={idx} style={{ padding: "2px 6px", borderRadius: "6px", background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}`, fontSize: "0.72rem", color: T.muted }}>
                        {item.foodItem?.name || "Item"} × {item.quantity}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>BILL TOTAL</p>
                  <p style={{ fontSize: "1.1rem", fontWeight: 800, color: T.orange }}>₹{o.totalAmount}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 5. Category Management
const CategoriesTab = () => {
  const dispatch = useDispatch();
  const categories = useSelector(selectCategories);
  const loading = useSelector(selectCategoriesLoading);
  const error = useSelector(selectCategoriesError);

  const [name, setName] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = create, object = edit
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { dispatch(fetchCategories()); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    if (editing) {
      await dispatch(updateCategoryThunk({ id: editing._id, name }));
    } else {
      await dispatch(createCategoryThunk(name));
    }
    setSubmitting(false);
    setModalOpen(false);
    setName("");
    setEditing(null);
  };

  const handleEditOpen = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setModalOpen(true);
  };

  const handleCreateOpen = () => {
    setEditing(null);
    setName("");
    setModalOpen(true);
  };

  const handleDelete = async () => {
    setSubmitting(true);
    await dispatch(deleteCategoryThunk(deleteId));
    setSubmitting(false);
    setDeleteId(null);
  };

  return (
    <div style={{ animation: "scaleIn 0.25s ease both" }}>
      <SectionHeader
        title="Food Categories"
        subtitle={`${categories.length} category listings configured`}
        action={
          <button onClick={handleCreateOpen} style={css.btnPrimary}>
            <Icons.Plus /> Create Category
          </button>
        }
      />
      <ErrorBox msg={error} />

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : categories.length === 0 ? (
        <div style={{ ...css.card, padding: "40px", textAlign: "center" }}><p style={{ color: T.muted, marginBottom: "14px" }}>No categories configured.</p><button onClick={handleCreateOpen} style={css.btnPrimary}><Icons.Plus /> Add Category</button></div>
      ) : (
        <div style={{ ...css.card, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}`, background: "rgba(255,255,255,0.02)" }}>
                {["Category Name", "Identifier", "Actions"].map(h => (
                  <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontSize: "0.75rem", color: T.dim, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map(c => (
                <tr key={c._id} style={{ borderBottom: `1px solid rgba(255,255,255,0.04)`, transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "14px 20px", fontSize: "0.875rem", fontWeight: 600, color: T.text }}>{c.name}</td>
                  <td style={{ padding: "14px 20px", fontSize: "0.8rem", color: T.dim, fontFamily: "monospace" }}>#{c._id}</td>
                  <td style={{ padding: "14px 20px", display: "flex", gap: "8px" }}>
                    <button onClick={() => handleEditOpen(c)} style={css.btnGhost}>
                      <Icons.Edit /> Edit
                    </button>
                    <button onClick={() => setDeleteId(c._id)} style={css.btnDanger}>
                      <Icons.Trash /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create/Edit Modal */}
      {modalOpen && (
        <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Update Category" : "Create Category"}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "20px" }}>
              <label style={css.label}>Category Name</label>
              <input
                type="text"
                required
                placeholder="e.g. South Indian"
                value={name}
                onChange={e => setName(e.target.value)}
                style={css.input}
              />
            </div>
            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setModalOpen(false)} style={css.btnGhost}>Cancel</button>
              <button type="submit" disabled={submitting} style={css.btnPrimary}>
                {submitting ? <Spinner size={16} /> : <Icons.Check />} Save
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <ConfirmModal
          open={!!deleteId}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
          loading={submitting}
          danger
          title="Delete Category"
          message="Are you sure you want to delete this food category? This action will permanently remove it from the catalog filters."
        />
      )}
    </div>
  );
};

// ── MAIN ADMIN DASHBOARD ──────────────────────────────────────────────────────

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectCurrentUser);
  const activeTab = useSelector(selectActiveTab);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { key: "analytics",   label: "Analytics",   Icon: Icons.Analytics },
    { key: "users",       label: "Users",       Icon: Icons.Users },
    { key: "restaurants", label: "Restaurants", Icon: Icons.Restaurant },
    { key: "orders",      label: "All Orders",  Icon: Icons.Orders },
    { key: "categories",  label: "Categories",  Icon: Icons.Categories },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "Inter, system-ui, sans-serif", display: "flex" }}>
      
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? "240px" : "64px",
        flexShrink: 0,
        background: T.surface,
        borderRight: `1px solid ${T.border}`,
        display: "flex",
        flexDirection: "column",
        transition: "width 0.3s cubic-bezier(.22,.68,0,1.2)",
        position: "sticky",
        top: 0,
        height: "100vh",
        overflow: "hidden",
        zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg, #3b82f6, #3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 12px rgba(59,130,246,0.35)" }}>
            <Icons.Flame />
          </div>
          {sidebarOpen && <span style={{ fontSize: "1.0625rem", fontWeight: 800, color: T.text, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>Swiggy Admin</span>}
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: "4px" }}>
          {menuItems.map(({ key, label, Icon }) => {
            const active = activeTab === key;
            return (
              <button key={key} onClick={() => dispatch(setActiveTab(key))} style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "10px 12px", borderRadius: "10px",
                background: active ? "rgba(59,130,246,0.12)" : "transparent",
                border: active ? "1px solid rgba(59,130,246,0.25)" : "1px solid transparent",
                color: active ? T.blue : T.muted,
                cursor: "pointer", fontFamily: "Inter, sans-serif",
                fontWeight: active ? 600 : 400, fontSize: "0.9rem",
                transition: "all 0.15s", textAlign: "left", whiteSpace: "nowrap",
              }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = T.text; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.muted; }}}
              >
                <span style={{ flexShrink: 0 }}><Icon /></span>
                {sidebarOpen && <span>{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Profile / Logout */}
        <div style={{ padding: "12px 8px", borderTop: `1px solid ${T.border}` }}>
          {sidebarOpen && user && (
            <div style={{ padding: "10px 12px", marginBottom: "4px", borderRadius: "10px", background: "rgba(255,255,255,0.03)" }}>
              <p style={{ fontSize: "0.8rem", color: T.text, fontWeight: 600, marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</p>
              <p style={{ fontSize: "0.7rem", color: T.dim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
            </div>
          )}
          <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 12px", borderRadius: "10px", background: "rgba(226,55,68,0.07)", border: "1px solid rgba(226,55,68,0.15)", color: "#ff6b7a", cursor: "pointer", fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: "0.875rem", width: "100%", whiteSpace: "nowrap", transition: "all 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(226,55,68,0.12)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(226,55,68,0.07)"}
          >
            <span style={{ flexShrink: 0 }}><Icons.Logout /></span>
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        
        {/* Topbar Header */}
        <header style={{ padding: "0 24px", height: "60px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: T.surface, position: "sticky", top: 0, zIndex: 50 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setSidebarOpen(v => !v)} style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}`, borderRadius: "8px", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.muted, transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = T.text}
              onMouseLeave={e => e.currentTarget.style.color = T.muted}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            <div>
              <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: T.text }}>
                {menuItems.find(n => n.key === activeTab)?.label}
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #3b82f6, #1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.875rem", fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        {/* Dashboard Tab Panels */}
        <div style={{ flex: 1, padding: "28px 28px 40px", overflowY: "auto" }}>
          {/* Keyframe Injector */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes scaleIn { from { opacity:0; transform: scale(0.92); } to { opacity:1; transform: scale(1); } }
            * { box-sizing: border-box; }
            input, textarea, select, button { font-family: Inter, system-ui, sans-serif; }
            input::placeholder { color: rgba(255,255,255,0.22); }
            ::-webkit-scrollbar { width: 5px; }
            ::-webkit-scrollbar-track { background: #0f0f1a; }
            ::-webkit-scrollbar-thumb { background: linear-gradient(#3b82f6, #1d4ed8); border-radius: 99px; }
          `}</style>

          {activeTab === "analytics"   && <AnalyticsTab />}
          {activeTab === "users"       && <UsersTab />}
          {activeTab === "restaurants" && <RestaurantsTab />}
          {activeTab === "orders"      && <OrdersTab />}
          {activeTab === "categories"  && <CategoriesTab />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
