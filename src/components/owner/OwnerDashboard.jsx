import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout, selectCurrentUser } from "../../Redux/slice/authSlice";
import {
  setActiveTab, selectActiveTab,
  // Restaurant
  fetchMyRestaurants, createRestaurantThunk, updateRestaurantThunk,
  selectRestaurants, selectRestaurantsLoad, selectRestaurantError,
  // Food
  fetchMyFoodItems, addFoodItemThunk, updateFoodItemThunk, deleteFoodItemThunk,
  selectFoodItems, selectFoodLoading, selectFoodError,
  // Orders
  fetchIncomingOrders, updateOrderStatusThunk,
  selectOrders, selectOrdersLoading, selectOrdersError,
} from "../../Redux/slice/ownerSlice";

/* ═══════════════════════════════════════════════════════════════════════════
   DESIGN TOKENS & SHARED STYLES
   ═══════════════════════════════════════════════════════════════════════════ */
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
  text:      "#f0f0ff",
  muted:     "rgba(255,255,255,0.45)",
  dim:       "rgba(255,255,255,0.22)",
};

const css = {
  card: {
    background: T.card,
    border: `1px solid ${T.border}`,
    borderRadius: "16px",
    transition: "border-color 0.2s, box-shadow 0.2s",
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
    transition: "border-color 0.2s, box-shadow 0.2s",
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

/* ── SVG Icons ──────────────────────────────────────────────────────────── */
const Icons = {
  Dashboard: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  Restaurant: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>,
  Food: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>,
  Orders: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>,
  Logout: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  Plus: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Edit: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Trash: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>,
  Refresh: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>,
  Close: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  Check: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Image: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  Flame: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 7 6 9 6 13a6 6 0 0012 0c0-4-3-6-6-11z" fill="white" opacity="0.9"/><path d="M12 8C10.5 11 9 12 9 14a3 3 0 006 0c0-2-1.5-3-3-6z" fill="white" opacity="0.5"/></svg>,
};

/* ── Status config ──────────────────────────────────────────────────────── */
const ORDER_STATUSES = ["Pending", "Preparing", "Out for delivery", "Delivered", "Cancelled"];
const statusColors = {
  Pending:          { bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.35)", color: "#f59e0b" },
  Preparing:        { bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.35)", color: "#60a5fa" },
  "Out for delivery":{ bg: "rgba(252,128,25,0.12)", border: "rgba(252,128,25,0.35)", color: "#FC8019" },
  Delivered:        { bg: "rgba(34,197,94,0.12)",  border: "rgba(34,197,94,0.35)",  color: "#22c55e" },
  Cancelled:        { bg: "rgba(226,55,68,0.12)",  border: "rgba(226,55,68,0.35)",  color: "#E23744" },
};

/* ═══════════════════════════════════════════════════════════════════════════
   SHARED COMPONENTS
   ═══════════════════════════════════════════════════════════════════════════ */

/* Loading spinner */
const Spinner = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="3"/>
    <path d="M12 2a10 10 0 0110 10" stroke={T.orange} strokeWidth="3" strokeLinecap="round"/>
  </svg>
);

/* Error box */
const ErrorBox = ({ msg, onClose }) => msg ? (
  <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(226,55,68,0.1)", border: "1px solid rgba(226,55,68,0.3)", color: "#ff6b7a", fontSize: "0.8125rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "16px" }}>
    <span>⚠️ {msg}</span>
    {onClose && <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#ff6b7a" }}><Icons.Close /></button>}
  </div>
) : null;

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

/* Status badge */
const StatusBadge = ({ status }) => {
  const cfg = statusColors[status] || statusColors.Pending;
  return (
    <span style={{ padding: "3px 10px", borderRadius: "99px", fontSize: "0.72rem", fontWeight: 600, ...cfg }}>
      {status}
    </span>
  );
};

/* Input field */
const Input = ({ label, type = "text", value, onChange, placeholder, required, style }) => (
  <div style={{ marginBottom: "14px", ...style }}>
    <label style={css.label}>{label}{required && <span style={{ color: T.red }}> *</span>}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      style={css.input}
      onFocus={e => { e.target.style.borderColor = T.orange; e.target.style.boxShadow = `0 0 0 3px rgba(252,128,25,0.12)`; }}
      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.09)"; e.target.style.boxShadow = "none"; }}
    />
  </div>
);

/* Textarea */
const Textarea = ({ label, value, onChange, placeholder, rows = 3 }) => (
  <div style={{ marginBottom: "14px" }}>
    <label style={css.label}>{label}</label>
    <textarea
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      style={{ ...css.input, resize: "vertical", lineHeight: 1.5 }}
      onFocus={e => { e.target.style.borderColor = T.orange; e.target.style.boxShadow = `0 0 0 3px rgba(252,128,25,0.12)`; }}
      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.09)"; e.target.style.boxShadow = "none"; }}
    />
  </div>
);

/* Select */
const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: "14px" }}>
    <label style={css.label}>{label}</label>
    <select
      value={value}
      onChange={onChange}
      style={{ ...css.input, cursor: "pointer", appearance: "none" }}
      onFocus={e => { e.target.style.borderColor = T.orange; e.target.style.boxShadow = `0 0 0 3px rgba(252,128,25,0.12)`; }}
      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.09)"; e.target.style.boxShadow = "none"; }}
    >
      {options.map(o => <option key={o.value} value={o.value} style={{ background: "#13131f" }}>{o.label}</option>)}
    </select>
  </div>
);

/* Image upload preview */
const ImagePicker = ({ label, previewUrl, onFile }) => {
  const ref = useRef();
  return (
    <div style={{ marginBottom: "14px" }}>
      <label style={css.label}>{label}</label>
      <div
        onClick={() => ref.current?.click()}
        style={{
          border: `2px dashed ${T.border}`, borderRadius: "12px",
          padding: "20px", textAlign: "center", cursor: "pointer",
          background: "rgba(255,255,255,0.02)", transition: "border-color 0.2s",
          overflow: "hidden",
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = `rgba(252,128,25,0.4)`}
        onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="preview" style={{ maxHeight: "120px", borderRadius: "8px", objectFit: "cover" }} />
        ) : (
          <div style={{ color: T.dim }}>
            <div style={{ marginBottom: "8px" }}><Icons.Image /></div>
            <p style={{ fontSize: "0.8rem" }}>Click to upload image</p>
          </div>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" style={{ display: "none" }} onChange={e => onFile(e.target.files[0])} />
    </div>
  );
};

/* Modal */
const Modal = ({ open, onClose, title, children, width = "520px" }) => {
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

/* Confirm dialog */
const ConfirmModal = ({ open, onClose, onConfirm, title, message, loading }) => (
  <Modal open={open} onClose={onClose} title={title} width="400px">
    <p style={{ color: T.muted, fontSize: "0.9rem", marginBottom: "24px" }}>{message}</p>
    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
      <button onClick={onClose} style={css.btnGhost}>Cancel</button>
      <button onClick={onConfirm} disabled={loading} style={{ ...css.btnDanger, padding: "10px 20px" }}>
        {loading ? <Spinner size={16} /> : <Icons.Trash />} Delete
      </button>
    </div>
  </Modal>
);

/* ═══════════════════════════════════════════════════════════════════════════
   RESTAURANT SECTION
   ═══════════════════════════════════════════════════════════════════════════ */
const RestaurantSection = () => {
  const dispatch  = useDispatch();
  const data      = useSelector(selectRestaurants);
  const loading   = useSelector(selectRestaurantsLoad);
  const error     = useSelector(selectRestaurantError);

  const [modalOpen, setModalOpen]   = useState(false);
  const [editing, setEditing]       = useState(null); // null = create, object = edit
  const [imageFile, setImageFile]   = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({ name: "", description: "", address: "", cuisine: "" });

  useEffect(() => { dispatch(fetchMyRestaurants()); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "", address: "", cuisine: "" });
    setImageFile(null); setImagePreview("");
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    setForm({ name: r.name, description: r.description || "", address: r.address, cuisine: Array.isArray(r.cuisine) ? r.cuisine.join(", ") : r.cuisine });
    setImagePreview(r.image || ""); setImageFile(null);
    setModalOpen(true);
  };

  const handleFile = (file) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("address", form.address);
    fd.append("cuisine", form.cuisine);
    if (imageFile) fd.append("image", imageFile);

    if (editing) {
      await dispatch(updateRestaurantThunk({ id: editing._id, formData: fd }));
    } else {
      await dispatch(createRestaurantThunk(fd));
    }
    setSubmitting(false);
    setModalOpen(false);
  };

  return (
    <div>
      <SectionHeader
        title="My Restaurants"
        subtitle={`${data.length} restaurant${data.length !== 1 ? "s" : ""} listed`}
        action={
          <button style={css.btnPrimary} onClick={openCreate}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(252,128,25,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <Icons.Plus /> Add Restaurant
          </button>
        }
      />

      <ErrorBox msg={error} />

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px", color: T.muted }}><Spinner size={32} /></div>
      ) : data.length === 0 ? (
        <div style={{ ...css.card, padding: "60px", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>🏪</div>
          <p style={{ color: T.muted, marginBottom: "16px" }}>No restaurants yet. Create your first one!</p>
          <button style={css.btnPrimary} onClick={openCreate}><Icons.Plus /> Create Restaurant</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {data.map(r => (
            <div key={r._id} style={{ ...css.card, overflow: "hidden", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHov; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ height: "140px", background: `linear-gradient(135deg, rgba(252,128,25,0.12), rgba(226,55,68,0.08))`, position: "relative", overflow: "hidden" }}>
                {r.image ? <img src={r.image} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "3rem" }}>🏪</div>
                )}
                <div style={{ position: "absolute", top: "8px", right: "8px" }}>
                  <button onClick={() => openEdit(r)} style={{ ...css.btnGhost, padding: "6px 10px", background: "rgba(0,0,0,0.6)", border: "1px solid rgba(255,255,255,0.15)", color: T.text }}>
                    <Icons.Edit /> Edit
                  </button>
                </div>
              </div>
              <div style={{ padding: "16px" }}>
                <h3 style={{ fontWeight: 700, color: T.text, marginBottom: "6px", fontSize: "1.0625rem" }}>{r.name}</h3>
                {r.description && <p style={{ fontSize: "0.8125rem", color: T.muted, marginBottom: "10px", lineHeight: 1.5 }}>{r.description}</p>}
                <p style={{ fontSize: "0.8rem", color: T.dim, marginBottom: "6px" }}>📍 {r.address}</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {(Array.isArray(r.cuisine) ? r.cuisine : [r.cuisine]).map((c, i) => (
                    <span key={i} style={{ padding: "2px 8px", borderRadius: "99px", fontSize: "0.7rem", background: "rgba(252,128,25,0.1)", border: "1px solid rgba(252,128,25,0.25)", color: T.orange }}>{c}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Update Restaurant" : "Create Restaurant"}>
        <form onSubmit={handleSubmit}>
          <ImagePicker label="Restaurant Image" previewUrl={imagePreview} onFile={handleFile} />
          <Input label="Restaurant Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Bombay Kitchen" required />
          <Textarea label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="What makes your restaurant special?" />
          <Input label="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="123 Food Street, City" required />
          <Input label="Cuisines (comma separated)" value={form.cuisine} onChange={e => setForm({...form, cuisine: e.target.value})} placeholder="Indian, Chinese, Continental" required />
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
            <button type="button" onClick={() => setModalOpen(false)} style={css.btnGhost}>Cancel</button>
            <button type="submit" disabled={submitting} style={css.btnPrimary}>
              {submitting ? <Spinner size={16} /> : <Icons.Check />} {editing ? "Save Changes" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   FOOD ITEMS SECTION
   ═══════════════════════════════════════════════════════════════════════════ */
const FoodSection = () => {
  const dispatch     = useDispatch();
  const foodItems    = useSelector(selectFoodItems);
  const restaurants  = useSelector(selectRestaurants);
  const loading      = useSelector(selectFoodLoading);
  const error        = useSelector(selectFoodError);

  const [modalOpen, setModalOpen]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [deleteId, setDeleteId]     = useState(null);
  const [deleting, setDeleting]     = useState(false);
  const [imageFile, setImageFile]   = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const initForm = { name: "", description: "", price: "", category: "", restaurantId: "", isAvailable: "true" };
  const [form, setForm] = useState(initForm);

  useEffect(() => { dispatch(fetchMyFoodItems()); dispatch(fetchMyRestaurants()); }, []);

  const openCreate = () => {
    setEditing(null); setForm({ ...initForm, restaurantId: restaurants[0]?._id || "" });
    setImageFile(null); setImagePreview(""); setModalOpen(true);
  };

  const openEdit = (f) => {
    setEditing(f);
    setForm({ name: f.name, description: f.description || "", price: String(f.price), category: f.category, restaurantId: f.restaurant?._id || f.restaurant || "", isAvailable: String(f.isAvailable) });
    setImagePreview(f.image || ""); setImageFile(null); setModalOpen(true);
  };

  const handleFile = (file) => { setImageFile(file); setImagePreview(URL.createObjectURL(file)); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append("category", form.category);
    fd.append("restaurantId", form.restaurantId);
    fd.append("isAvailable", form.isAvailable);
    if (imageFile) fd.append("image", imageFile);

    if (editing) await dispatch(updateFoodItemThunk({ id: editing._id, formData: fd }));
    else         await dispatch(addFoodItemThunk(fd));
    setSubmitting(false);
    setModalOpen(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await dispatch(deleteFoodItemThunk(deleteId));
    setDeleting(false); setDeleteId(null);
  };

  const categories = ["Starters", "Main Course", "Desserts", "Beverages", "Breads", "Rice & Biryani", "Soups", "Salads", "Pizza", "Burgers", "Wraps", "Snacks"];

  return (
    <div>
      <SectionHeader
        title="Food Menu"
        subtitle={`${foodItems.length} item${foodItems.length !== 1 ? "s" : ""} in your menu`}
        action={
          <button style={css.btnPrimary} onClick={openCreate} disabled={restaurants.length === 0}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(252,128,25,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <Icons.Plus /> Add Food Item
          </button>
        }
      />

      {restaurants.length === 0 && (
        <div style={{ ...css.card, padding: "20px", marginBottom: "20px", borderColor: "rgba(245,158,11,0.3)", background: "rgba(245,158,11,0.06)" }}>
          <p style={{ color: "#f59e0b", fontSize: "0.875rem" }}>⚠️ Create a restaurant first before adding food items.</p>
        </div>
      )}

      <ErrorBox msg={error} />

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : foodItems.length === 0 ? (
        <div style={{ ...css.card, padding: "60px", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>🍽️</div>
          <p style={{ color: T.muted, marginBottom: "16px" }}>No food items yet. Add your first dish!</p>
          {restaurants.length > 0 && <button style={css.btnPrimary} onClick={openCreate}><Icons.Plus /> Add Food Item</button>}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "14px" }}>
          {foodItems.map(f => (
            <div key={f._id} style={{ ...css.card, overflow: "hidden", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHov; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ height: "120px", background: "linear-gradient(135deg, rgba(252,128,25,0.08), rgba(226,55,68,0.06))", position: "relative", overflow: "hidden" }}>
                {f.image
                  ? <img src={f.image} alt={f.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "2.5rem" }}>🍕</div>
                }
                <div style={{ position: "absolute", top: "6px", left: "6px" }}>
                  <span style={{ padding: "2px 8px", borderRadius: "99px", fontSize: "0.68rem", fontWeight: 600, background: f.isAvailable ? "rgba(34,197,94,0.8)" : "rgba(226,55,68,0.8)", color: "#fff" }}>
                    {f.isAvailable ? "Available" : "Unavailable"}
                  </span>
                </div>
              </div>
              <div style={{ padding: "14px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px", marginBottom: "6px" }}>
                  <h4 style={{ fontWeight: 600, color: T.text, fontSize: "0.9375rem", flex: 1 }}>{f.name}</h4>
                  <span style={{ fontWeight: 700, color: T.orange, fontSize: "1rem", whiteSpace: "nowrap" }}>₹{f.price}</span>
                </div>
                {f.description && <p style={{ fontSize: "0.78rem", color: T.dim, marginBottom: "8px", lineHeight: 1.4 }}>{f.description.slice(0, 60)}{f.description.length > 60 ? "…" : ""}</p>}
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
                  <span style={{ padding: "2px 8px", borderRadius: "99px", fontSize: "0.7rem", background: "rgba(252,128,25,0.1)", border: "1px solid rgba(252,128,25,0.2)", color: T.orange }}>{f.category}</span>
                  {f.restaurant?.name && <span style={{ fontSize: "0.7rem", color: T.dim }}>• {f.restaurant.name}</span>}
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => openEdit(f)} style={{ ...css.btnGhost, flex: 1, justifyContent: "center" }}><Icons.Edit /> Edit</button>
                  <button onClick={() => setDeleteId(f._id)} style={{ ...css.btnDanger, flex: 1, justifyContent: "center" }}><Icons.Trash /> Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Food Item" : "Add Food Item"}>
        <form onSubmit={handleSubmit}>
          <ImagePicker label="Food Image" previewUrl={imagePreview} onFile={handleFile} />
          <Input label="Food Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Paneer Tikka" required />
          <Textarea label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Describe the dish…" rows={2} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <Input label="Price (₹)" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="199" required />
            <Select label="Category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} options={categories.map(c => ({ value: c, label: c }))} />
          </div>
          <Select label="Restaurant" value={form.restaurantId} onChange={e => setForm({...form, restaurantId: e.target.value})}
            options={restaurants.map(r => ({ value: r._id, label: r.name }))}
          />
          <Select label="Availability" value={form.isAvailable} onChange={e => setForm({...form, isAvailable: e.target.value})}
            options={[{ value: "true", label: "✅ Available" }, { value: "false", label: "❌ Unavailable" }]}
          />
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
            <button type="button" onClick={() => setModalOpen(false)} style={css.btnGhost}>Cancel</button>
            <button type="submit" disabled={submitting} style={css.btnPrimary}>
              {submitting ? <Spinner size={16} /> : <Icons.Check />} {editing ? "Save Changes" : "Add Item"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm delete */}
      <ConfirmModal
        open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} loading={deleting}
        title="Delete Food Item" message="Are you sure? This action cannot be undone."
      />
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   ORDERS SECTION
   ═══════════════════════════════════════════════════════════════════════════ */
const OrdersSection = () => {
  const dispatch = useDispatch();
  const orders   = useSelector(selectOrders);
  const loading  = useSelector(selectOrdersLoading);
  const error    = useSelector(selectOrdersError);

  const [filter, setFilter]         = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => { dispatch(fetchIncomingOrders()); }, []);

  const handleStatusUpdate = async (orderId, status) => {
    setUpdatingId(orderId);
    await dispatch(updateOrderStatusThunk({ id: orderId, status }));
    setUpdatingId(null);
  };

  const nextStatus = { Pending: "Preparing", Preparing: "Out for delivery", "Out for delivery": "Delivered" };

  const filtered = filter === "All" ? orders : orders.filter(o => o.status === filter);

  return (
    <div>
      <SectionHeader
        title="Incoming Orders"
        subtitle={`${orders.length} total order${orders.length !== 1 ? "s" : ""}`}
        action={
          <button onClick={() => dispatch(fetchIncomingOrders())} style={css.btnGhost}>
            <Icons.Refresh /> Refresh
          </button>
        }
      />

      <ErrorBox msg={error} />

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {["All", ...ORDER_STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            style={{
              padding: "6px 14px", borderRadius: "99px", fontSize: "0.8rem", fontWeight: 500, cursor: "pointer",
              border: `1px solid ${filter === s ? T.orange : T.border}`,
              background: filter === s ? "rgba(252,128,25,0.12)" : "rgba(255,255,255,0.03)",
              color: filter === s ? T.orange : T.muted,
              fontFamily: "Inter, sans-serif",
              transition: "all 0.2s",
            }}
          >{s} {s === "All" ? `(${orders.length})` : `(${orders.filter(o => o.status === s).length})`}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "60px" }}><Spinner size={32} /></div>
      ) : filtered.length === 0 ? (
        <div style={{ ...css.card, padding: "60px", textAlign: "center" }}>
          <div style={{ fontSize: "3rem", marginBottom: "12px" }}>📦</div>
          <p style={{ color: T.muted }}>No {filter !== "All" ? filter.toLowerCase() : ""} orders found.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.map(o => {
            const isUpdating = updatingId === o._id;
            const next = nextStatus[o.status];
            return (
              <div key={o._id} style={{ ...css.card, padding: "20px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHov; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                  {/* Left info */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                      <span style={{ fontSize: "0.75rem", color: T.dim, fontFamily: "monospace" }}>#{o._id?.slice(-8).toUpperCase()}</span>
                      <StatusBadge status={o.status} />
                      <span style={{ fontSize: "0.72rem", color: T.dim }}>
                        {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "10px", marginBottom: "12px" }}>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>CUSTOMER</p>
                        <p style={{ fontSize: "0.875rem", color: T.text, fontWeight: 500 }}>{o.customer?.name || "—"}</p>
                        <p style={{ fontSize: "0.75rem", color: T.dim }}>{o.customer?.email || ""}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>RESTAURANT</p>
                        <p style={{ fontSize: "0.875rem", color: T.text, fontWeight: 500 }}>{o.restaurant?.name || "—"}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>DELIVERY TO</p>
                        <p style={{ fontSize: "0.8rem", color: T.muted, lineHeight: 1.4 }}>{o.deliveryAddress}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "2px" }}>TOTAL</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: 700, color: T.orange }}>₹{o.totalAmount}</p>
                      </div>
                    </div>

                    {/* Items */}
                    <div>
                      <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "6px" }}>ORDER ITEMS</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {o.items?.map((item, i) => (
                          <span key={i} style={{ padding: "3px 10px", borderRadius: "8px", fontSize: "0.78rem", background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}`, color: T.muted }}>
                            {item.foodItem?.name || "Item"} × {item.quantity} <span style={{ color: T.orange }}>₹{item.price}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Status flow */}
                  {o.status !== "Delivered" && o.status !== "Cancelled" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "160px" }}>
                      {next && (
                        <button
                          onClick={() => handleStatusUpdate(o._id, next)}
                          disabled={isUpdating}
                          style={{ ...css.btnPrimary, width: "100%", justifyContent: "center", fontSize: "0.8125rem" }}
                        >
                          {isUpdating ? <Spinner size={14} /> : <Icons.Check />}
                          → {next}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   DASHBOARD OVERVIEW
   ═══════════════════════════════════════════════════════════════════════════ */
const DashboardOverview = ({ onNav }) => {
  const dispatch    = useDispatch();
  const restaurants = useSelector(selectRestaurants);
  const foodItems   = useSelector(selectFoodItems);
  const orders      = useSelector(selectOrders);

  useEffect(() => {
    dispatch(fetchMyRestaurants());
    dispatch(fetchMyFoodItems());
    dispatch(fetchIncomingOrders());
  }, []);

  const pendingOrders   = orders.filter(o => o.status === "Pending").length;
  const todayRevenue    = orders.filter(o => o.status === "Delivered").reduce((s, o) => s + o.totalAmount, 0);
  const recentOrders    = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: T.text, letterSpacing: "-0.02em", marginBottom: "4px" }}>Dashboard Overview</h2>
        <p style={{ color: T.muted, fontSize: "0.9rem" }}>Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "14px", marginBottom: "28px" }}>
        <StatCard icon={<Icons.Restaurant />} label="Restaurants" value={restaurants.length} sub="Active listings" color={T.orange} />
        <StatCard icon={<Icons.Food />} label="Menu Items" value={foodItems.length} sub="Food items" color="#60a5fa" />
        <StatCard icon={<Icons.Orders />} label="Total Orders" value={orders.length} sub="All time" color={T.green} />
        <StatCard icon="🕐" label="Pending" value={pendingOrders} sub="Awaiting action" color={T.yellow} />
        <StatCard icon="💰" label="Revenue" value={`₹${todayRevenue}`} sub="Delivered orders" color={T.green} />
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "28px" }}>
        <button onClick={() => onNav("restaurants")} style={{ ...css.card, padding: "20px", cursor: "pointer", textAlign: "left", border: `1px solid ${T.border}`, background: T.card, display: "flex", alignItems: "center", gap: "14px", transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHov; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.transform = "none"; }}
        >
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(252,128,25,0.12)", border: "1px solid rgba(252,128,25,0.25)", display: "flex", alignItems: "center", justifyContent: "center", color: T.orange }}>
            <Icons.Restaurant />
          </div>
          <div>
            <p style={{ fontWeight: 600, color: T.text, marginBottom: "3px" }}>Manage Restaurants</p>
            <p style={{ fontSize: "0.8rem", color: T.muted }}>Add or update your listings</p>
          </div>
        </button>
        <button onClick={() => onNav("food")} style={{ ...css.card, padding: "20px", cursor: "pointer", textAlign: "left", border: `1px solid ${T.border}`, background: T.card, display: "flex", alignItems: "center", gap: "14px", transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHov; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.transform = "none"; }}
        >
          <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "rgba(96,165,250,0.12)", border: "1px solid rgba(96,165,250,0.25)", display: "flex", alignItems: "center", justifyContent: "center", color: "#60a5fa" }}>
            <Icons.Food />
          </div>
          <div>
            <p style={{ fontWeight: 600, color: T.text, marginBottom: "3px" }}>Food Menu</p>
            <p style={{ fontSize: "0.8rem", color: T.muted }}>Add, edit or remove dishes</p>
          </div>
        </button>
      </div>

      {/* Recent orders */}
      {recentOrders.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
            <h3 style={{ fontSize: "1.0625rem", fontWeight: 700, color: T.text }}>Recent Orders</h3>
            <button onClick={() => onNav("orders")} style={{ ...css.btnGhost, fontSize: "0.8rem" }}>View all →</button>
          </div>
          <div style={{ ...css.card, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                  {["Order ID", "Customer", "Amount", "Status", "Date"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.72rem", color: T.dim, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o._id} style={{ borderBottom: `1px solid rgba(255,255,255,0.04)`, transition: "background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "12px 16px", fontSize: "0.8rem", color: T.dim, fontFamily: "monospace" }}>#{o._id?.slice(-8).toUpperCase()}</td>
                    <td style={{ padding: "12px 16px", fontSize: "0.875rem", color: T.text }}>{o.customer?.name || "—"}</td>
                    <td style={{ padding: "12px 16px", fontSize: "0.875rem", color: T.orange, fontWeight: 600 }}>₹{o.totalAmount}</td>
                    <td style={{ padding: "12px 16px" }}><StatusBadge status={o.status} /></td>
                    <td style={{ padding: "12px 16px", fontSize: "0.8rem", color: T.dim }}>{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN OWNER DASHBOARD
   ═══════════════════════════════════════════════════════════════════════════ */
const OwnerDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user     = useSelector(selectCurrentUser);
  const tab      = useSelector(selectActiveTab);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { key: "dashboard",   label: "Dashboard",   Icon: Icons.Dashboard },
    { key: "restaurants", label: "Restaurants", Icon: Icons.Restaurant },
    { key: "food",        label: "Food Menu",   Icon: Icons.Food },
    { key: "orders",      label: "Orders",      Icon: Icons.Orders },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "Inter, system-ui, sans-serif", display: "flex" }}>

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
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
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg, #FC8019, #E23744)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 12px rgba(252,128,25,0.35)" }}>
            <Icons.Flame />
          </div>
          {sidebarOpen && <span style={{ fontSize: "1.0625rem", fontWeight: 800, color: T.text, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>Swiggy Owner</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: "4px" }}>
          {navItems.map(({ key, label, Icon }) => {
            const active = tab === key;
            return (
              <button key={key} onClick={() => dispatch(setActiveTab(key))} style={{
                display: "flex", alignItems: "center", gap: "12px",
                padding: "10px 12px", borderRadius: "10px",
                background: active ? "rgba(252,128,25,0.12)" : "transparent",
                border: active ? "1px solid rgba(252,128,25,0.25)" : "1px solid transparent",
                color: active ? T.orange : T.muted,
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

        {/* Bottom — user + logout */}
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

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        {/* Topbar */}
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
                {navItems.find(n => n.key === tab)?.label}
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #FC8019, #E23744)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.875rem", fontWeight: 700 }}>
              {user?.name?.charAt(0)?.toUpperCase() || "O"}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div style={{ flex: 1, padding: "28px 28px 40px", overflowY: "auto" }}>
          {/* Keyframe injection */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            @keyframes spin { to { transform: rotate(360deg); } }
            @keyframes scaleIn { from { opacity:0; transform: scale(0.92); } to { opacity:1; transform: scale(1); } }
            * { box-sizing: border-box; }
            input, textarea, select, button { font-family: Inter, system-ui, sans-serif; }
            input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.22); }
            ::-webkit-scrollbar { width: 5px; }
            ::-webkit-scrollbar-track { background: #0f0f1a; }
            ::-webkit-scrollbar-thumb { background: linear-gradient(#FC8019,#E23744); border-radius: 99px; }
          `}</style>

          {tab === "dashboard"   && <DashboardOverview onNav={t => dispatch(setActiveTab(t))} />}
          {tab === "restaurants" && <RestaurantSection />}
          {tab === "food"        && <FoodSection />}
          {tab === "orders"      && <OrdersSection />}
        </div>
      </main>
    </div>
  );
};

export default OwnerDashboard;
