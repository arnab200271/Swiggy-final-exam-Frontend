import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout, selectIsAuthenticated, selectCurrentUser } from "../../Redux/slice/authSlice";
import {
  fetchRestaurants, fetchFoodItems, fetchCart, fetchOrderHistory,
  addToCartThunk, updateCartItemThunk, removeFromCartThunk, clearCartThunk,
  placeOrderThunk, setCartOpen, setAuthRequiredAlert,
  selectRestaurants, selectRestaurantsLoad, selectRestaurantsError,
  selectFoodItems, selectFoodLoading, selectFoodError,
  selectCart, selectCartLoading, selectCartError,
  selectOrders, selectOrdersLoading, selectOrdersError,
  selectCartOpen, selectAuthRequiredAlert, setSearchQuery, selectSearchQuery,
  setSelectedCuisine, selectSelectedCuisine
} from "../../Redux/slice/customerSlice";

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
    justifyContent: "center",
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
};

const Icons = {
  Search: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  Cart: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>,
  User: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  History: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>,
  Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Minus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Close: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  ArrowRight: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  Flame: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2C9 7 6 9 6 13a6 6 0 0012 0c0-4-3-6-6-11z" fill="white" opacity="0.9"/><path d="M12 8C10.5 11 9 12 9 14a3 3 0 006 0c0-2-1.5-3-3-6z" fill="white" opacity="0.5"/></svg>,
  Star: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ verticalAlign: "middle" }}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  Clock: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
};

const CustomerPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isAuth = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  const restaurants = useSelector(selectRestaurants);
  const restaurantsLoad = useSelector(selectRestaurantsLoad);
  const foodItems = useSelector(selectFoodItems);
  const foodLoading = useSelector(selectFoodLoading);

  const cart = useSelector(selectCart);
  const cartOpen = useSelector(selectCartOpen);
  const cartLoading = useSelector(selectCartLoading);
  const cartError = useSelector(selectCartError);

  const orders = useSelector(selectOrders);
  const ordersLoading = useSelector(selectOrdersLoading);

  const searchQuery = useSelector(selectSearchQuery);
  const selectedCuisine = useSelector(selectSelectedCuisine);
  const showAuthAlert = useSelector(selectAuthRequiredAlert);

  const [activeTab, setActiveTab] = useState("browse"); // browse | orders
  const [address, setAddress] = useState("");
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [successOrder, setSuccessOrder] = useState(false);

  useEffect(() => {
    if (isAuth) {
      if (user?.role === "owner") {
        navigate("/owner/dashboard", { replace: true });
      } else if (user?.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      }
    }
  }, [isAuth, user, navigate]);

  useEffect(() => {
    dispatch(fetchRestaurants());
    dispatch(fetchFoodItems());
    if (isAuth) {
      dispatch(fetchCart());
      dispatch(fetchOrderHistory());
    }
  }, [isAuth, dispatch]);

  const handleActionWithAuth = (action) => {
    if (!isAuth) {
      dispatch(setAuthRequiredAlert(true));
      return;
    }
    action();
  };

  const handleAddToCart = (foodItem) => {
    handleActionWithAuth(async () => {
      // Check single restaurant policy
      if (cart?.restaurant && cart.items.length > 0 && cart.restaurant._id !== foodItem.restaurant._id && cart.restaurant !== foodItem.restaurant) {
        const result = await Swal.fire({
          title: "Different Restaurant",
          text: "Adding items from a different restaurant will clear your current cart. Proceed?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Yes, clear cart",
          cancelButtonText: "Cancel",
          background: "#1a1a2e",
          color: "#ffffff",
          confirmButtonColor: "#FC8019",
          cancelButtonColor: "rgba(255,255,255,0.1)",
          borderRadius: "16px",
        });
        if (result.isConfirmed) {
          dispatch(clearCartThunk()).then(() => {
            dispatch(addToCartThunk({ foodItemId: foodItem._id, quantity: 1 })).then(() => {
              Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: `<span style="font-size:14px">🛒 <strong>${foodItem.name}</strong> added to cart!</span>`,
                showConfirmButton: false,
                timer: 2500,
                timerProgressBar: true,
                background: "#1a1a2e",
                color: "#fff",
                iconColor: "#FC8019",
              });
            });
          });
        }
        return;
      }
      dispatch(addToCartThunk({ foodItemId: foodItem._id, quantity: 1 })).then((res) => {
        if (addToCartThunk.fulfilled.match(res)) {
          Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: `<span style="font-size:14px">🛒 <strong>${foodItem.name}</strong> added to cart!</span>`,
            showConfirmButton: false,
            timer: 2500,
            timerProgressBar: true,
            background: "#1a1a2e",
            color: "#fff",
            iconColor: "#FC8019",
          });
        }
      });
    });
  };

  const handleQuantityUpdate = (itemId, currentQty, amount) => {
    const nextQty = currentQty + amount;
    if (nextQty <= 0) {
      dispatch(removeFromCartThunk(itemId));
    } else {
      dispatch(updateCartItemThunk({ foodItemId: itemId, quantity: nextQty }));
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!address.trim()) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "warning",
        title: "<span style=\"font-size:14px\">📍 Delivery address is required!</span>",
        showConfirmButton: false,
        timer: 2500,
        background: "#1a1a2e",
        color: "#fff",
        iconColor: "#FC8019",
      });
      return;
    }

    setOrderSubmitting(true);
    const result = await dispatch(placeOrderThunk({ deliveryAddress: address }));
    setOrderSubmitting(false);

    if (placeOrderThunk.fulfilled.match(result)) {
      setAddress("");
      dispatch(fetchOrderHistory());
      dispatch(setCartOpen(false));
      // 🎉 Order success Swal
      Swal.fire({
        title: "<span style=\"font-size:20px;font-weight:700\">🎉 Order Placed!</span>",
        html: `<p style="color:rgba(255,255,255,0.6);font-size:14px;margin:0">Your order has been placed successfully.<br/>Track it in <strong style=\"color:#FC8019\">My Orders</strong>.</p>`,
        icon: "success",
        confirmButtonText: "View My Orders",
        showCancelButton: true,
        cancelButtonText: "Continue Browsing",
        background: "#1a1a2e",
        color: "#ffffff",
        confirmButtonColor: "#FC8019",
        cancelButtonColor: "rgba(255,255,255,0.1)",
        timer: 6000,
        timerProgressBar: true,
      }).then((res) => {
        if (res.isConfirmed) setActiveTab("orders");
      });
    } else {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: `<span style="font-size:14px">❌ ${result.payload || "Failed to place order. Try again."}</span>`,
        showConfirmButton: false,
        timer: 3000,
        background: "#1a1a2e",
        color: "#fff",
        iconColor: "#E23744",
      });
    }
  };

  const cuisines = ["All", "Burgers", "Pizza", "Rice & Biryani", "Desserts", "Indian", "Italian", "Starters", "Main Course"];

  // Filter logic
  const filteredFood = foodItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.restaurant?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCuisine = selectedCuisine === "All" || item.category === selectedCuisine;
    return matchesSearch && matchesCuisine;
  });

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;
  const cartSubtotal = cart?.items?.reduce((sum, i) => sum + (i.foodItem?.price || 0) * i.quantity, 0) || 0;

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "Inter, system-ui, sans-serif", color: T.text, paddingBottom: "80px" }}>
      
      {/* ── Header Navbar ─────────────────────────────────────────────────── */}
      <header style={{ position: "sticky", top: 0, zIndex: 200, background: "rgba(15, 15, 26, 0.75)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${T.border}`, height: "72px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px" }}>
        
        {/* Brand */}
        <div onClick={() => setActiveTab("browse")} style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: `linear-gradient(135deg, ${T.orange}, ${T.red})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(252,128,25,0.4)" }}>
            <Icons.Flame />
          </div>
          <span style={{ fontSize: "1.25rem", fontWeight: 800, background: "linear-gradient(135deg, #fff, rgba(255,255,255,0.7))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.03em" }}>Swiggy</span>
        </div>

        {/* Search */}
        {activeTab === "browse" && (
          <div style={{ flex: 1, maxWidth: "460px", margin: "0 20px", position: "relative" }}>
            <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: T.dim }}><Icons.Search /></span>
            <input
              type="text"
              placeholder="Search dishes or restaurants..."
              value={searchQuery}
              onChange={e => dispatch(setSearchQuery(e.target.value))}
              style={{ ...css.input, paddingLeft: "42px", borderRadius: "99px", background: "rgba(255,255,255,0.03)", border: `1px solid ${T.border}` }}
              onFocus={e => e.target.style.borderColor = T.orange}
              onBlur={e => e.target.style.borderColor = T.border}
            />
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <button
            onClick={() => setActiveTab("browse")}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: activeTab === "browse" ? T.orange : T.muted,
              fontSize: "0.9rem", fontWeight: 600, padding: "8px 12px"
            }}
          >
            Browse
          </button>
          
          <button
            onClick={() => handleActionWithAuth(() => setActiveTab("orders"))}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: activeTab === "orders" ? T.orange : T.muted,
              fontSize: "0.9rem", fontWeight: 600, padding: "8px 12px",
              display: "flex", alignItems: "center", gap: "6px"
            }}
          >
            <Icons.History /> Orders
          </button>

          {/* Cart Icon */}
          <button
            onClick={() => dispatch(setCartOpen(true))}
            style={{
              position: "relative", background: "rgba(255,255,255,0.04)", border: `1px solid ${T.border}`,
              borderRadius: "12px", width: "42px", height: "42px", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", color: T.text,
              transition: "all 0.2s"
            }}
          >
            <Icons.Cart />
            {cartCount > 0 && (
              <span style={{ position: "absolute", top: "-5px", right: "-5px", background: T.orange, color: "#fff", fontSize: "0.7rem", fontWeight: 700, borderRadius: "50%", width: "18px", height: "18px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(252,128,25,0.5)" }}>
                {cartCount}
              </span>
            )}
          </button>

          {/* User profile */}
          {isAuth ? (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginLeft: "8px", borderLeft: `1px solid ${T.border}`, paddingLeft: "16px" }}>
              <div style={{ display: "none", md: "block", textAlign: "right" }}>
                <p style={{ fontSize: "0.8rem", fontWeight: 600 }}>{user?.name}</p>
                <p style={{ fontSize: "0.7rem", color: T.dim }}>Customer</p>
              </div>
              <button
                onClick={() => { dispatch(logout()); navigate("/login"); }}
                style={{ ...css.btnGhost, padding: "6px 12px", fontSize: "0.75rem", background: "rgba(226,55,68,0.08)", border: "1px solid rgba(226,55,68,0.2)", color: "#ff6b7a" }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate("/login")}
              style={{ ...css.btnPrimary, padding: "8px 16px", borderRadius: "10px", fontSize: "0.85rem" }}
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* ── Main Layout ─────────────────────────────────────────────────────── */}
      <main style={{ maxWidth: "1200px", margin: "32px auto 0", padding: "0 24px" }}>
        
        {/* Browse Tab */}
        {activeTab === "browse" && (
          <div>
            {/* Hero Section */}
            {selectedCuisine === "All" && !searchQuery && (
              <div className="hero-banner anim-fade-up">
                <div className="hero-content">
                  <span style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(252,128,25,0.12)", border: "1px solid rgba(252,128,25,0.2)", color: T.orange, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", display: "inline-block", marginBottom: "14px" }}>⚡ Super Fast Delivery</span>
                  <h1 style={{ fontSize: "2.5rem", fontWeight: 850, lineHeight: 1.15, marginBottom: "14px", letterSpacing: "-0.03em" }}>
                    Hot & Delicious Food<br />
                    <span className="grad-brand-text">Delivered Instantly</span>
                  </h1>
                  <p style={{ color: T.muted, fontSize: "0.95rem", lineHeight: 1.5, marginBottom: "24px" }}>
                    Explore the finest local restaurants, order your favorite meals, and experience lightning-fast delivery straight to your doorstep.
                  </p>
                  
                  {/* Stats info */}
                  <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "1.25rem" }}>🍔</span>
                      <div>
                        <p style={{ fontSize: "0.875rem", fontWeight: 700, lineHeight: 1.1 }}>50+ Cuisines</p>
                        <p style={{ fontSize: "0.7rem", color: T.dim }}>Delicious variety</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "1.25rem" }}>🛵</span>
                      <div>
                        <p style={{ fontSize: "0.875rem", fontWeight: 700, lineHeight: 1.1 }}>Under 30 Min</p>
                        <p style={{ fontSize: "0.7rem", color: T.dim }}>Guaranteed delivery</p>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "1.25rem" }}>⭐</span>
                      <div>
                        <p style={{ fontSize: "0.875rem", fontWeight: 700, lineHeight: 1.1 }}>4.8 Rated</p>
                        <p style={{ fontSize: "0.7rem", color: T.dim }}>Loved by customers</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hero graphic */}
                <div style={{ display: "none", md: "block" }}>
                  <img
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"
                    alt="Delicious Spread"
                    className="hero-image"
                  />
                </div>
              </div>
            )}

            {/* Cuisines Filters */}
            <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "14px", marginBottom: "32px", scrollbarWidth: "none" }}>
              {cuisines.map(c => (
                <button
                  key={c.name}
                  onClick={() => dispatch(setSelectedCuisine(c.name))}
                  className={`cuisine-btn ${selectedCuisine === c.name ? "active" : ""}`}
                >
                  <span>{c.icon}</span> {c.name}
                </button>
              ))}
            </div>

            {/* Popular Restaurants */}
            {selectedCuisine === "All" && !searchQuery && (
              <section style={{ marginBottom: "40px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "18px", letterSpacing: "-0.02em" }}>Popular Restaurants</h3>
                {restaurantsLoad ? (
                  <div style={{ textAlign: "center", padding: "30px", color: T.muted }}>Loading...</div>
                ) : restaurants.length === 0 ? (
                  <p style={{ color: T.muted, fontSize: "0.875rem" }}>No restaurants listed.</p>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
                    {restaurants.map(r => (
                      <div key={r._id} className="res-card">
                        <div style={{ height: "135px", background: "linear-gradient(135deg, rgba(252,128,25,0.1), rgba(226,55,68,0.05))", position: "relative", overflow: "hidden" }}>
                          {r.image ? (
                            <img src={r.image} alt={r.name} className="res-card-img" />
                          ) : (
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "3rem" }}>🏪</div>
                          )}
                          <div style={{ position: "absolute", bottom: "8px", left: "8px", display: "flex", gap: "6px" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", background: "rgba(34,197,94,0.9)", color: "#fff", fontSize: "0.68rem", fontWeight: 700, padding: "2px 6px", borderRadius: "6px" }}>
                              <Icons.Star /> {r.rating || "4.2"}
                            </span>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", background: "rgba(0,0,0,0.7)", color: "#fff", fontSize: "0.68rem", fontWeight: 600, padding: "2px 6px", borderRadius: "6px" }}>
                              <Icons.Clock /> {r.time || "25 mins"}
                            </span>
                          </div>
                        </div>
                        <div style={{ padding: "16px" }}>
                          <h4 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "4px" }}>{r.name}</h4>
                          <p style={{ fontSize: "0.78rem", color: T.dim, marginBottom: "8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description || r.address}</p>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                            {(Array.isArray(r.cuisine) ? r.cuisine : [r.cuisine]).slice(0, 3).map((c, i) => (
                              <span key={i} style={{ padding: "2px 8px", borderRadius: "99px", fontSize: "0.65rem", background: "rgba(252,128,25,0.08)", border: "1px solid rgba(252,128,25,0.2)", color: T.orange }}>{c}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Featured Food Items */}
            <section>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "18px", letterSpacing: "-0.02em" }}>
                {selectedCuisine !== "All" ? `${selectedCuisine} Collection` : "Popular Dishes"}
              </h3>
              {foodLoading ? (
                <div style={{ textAlign: "center", padding: "40px", color: T.muted }}>Loading dishes...</div>
              ) : filteredFood.length === 0 ? (
                <div style={{ ...css.card, padding: "40px", textAlign: "center" }}>
                  <p style={{ color: T.muted }}>No dishes match your filters.</p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "16px" }}>
                  {filteredFood.map(item => (
                    <div key={item._id} className="food-card">
                      <div style={{ height: "140px", background: "linear-gradient(135deg, rgba(252,128,25,0.05), rgba(226,55,68,0.03))", position: "relative", overflow: "hidden" }}>
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="food-card-img" />
                        ) : (
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "3rem" }}>🍕</div>
                        )}
                        <span style={{ position: "absolute", top: "8px", right: "8px", background: "rgba(0,0,0,0.6)", color: T.orange, fontSize: "0.68rem", fontWeight: 700, padding: "2px 8px", borderRadius: "99px", border: `1px solid ${T.border}` }}>
                          {item.category}
                        </span>
                      </div>
                      
                      <div style={{ padding: "16px", display: "flex", flexDirection: "column", flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "6px", marginBottom: "4px" }}>
                          <h4 style={{ fontWeight: 700, fontSize: "0.95rem" }}>{item.name}</h4>
                          <span style={{ fontWeight: 800, color: T.orange, fontSize: "1rem" }}>₹{item.price}</span>
                        </div>
                        
                        <p style={{ fontSize: "0.78rem", color: T.muted, marginBottom: "4px" }}>
                          By <span style={{ color: T.text, fontWeight: 500 }}>{item.restaurant?.name || "Partner"}</span>
                        </p>
                        
                        <p style={{ fontSize: "0.76rem", color: T.dim, marginBottom: "16px", flex: 1, lineHeight: 1.4 }}>
                          {item.description || "Fresh and delicious, prepared with finest ingredients."}
                        </p>
                        
                        <button
                          onClick={() => handleAddToCart(item)}
                          style={{ ...css.btnPrimary, width: "100%", padding: "8px 16px", fontSize: "0.8rem", borderRadius: "8px" }}
                        >
                          <Icons.Plus /> Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "1.35rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Your Order History</h3>
              <button onClick={() => dispatch(fetchOrderHistory())} style={{ ...css.btnGhost, fontSize: "0.8rem" }}>Refresh</button>
            </div>
            
            {ordersLoading ? (
              <div style={{ textAlign: "center", padding: "40px", color: T.muted }}>Loading history...</div>
            ) : orders.length === 0 ? (
              <div style={{ ...css.card, padding: "40px", textAlign: "center" }}>
                <p style={{ color: T.muted, marginBottom: "12px" }}>No orders placed yet.</p>
                <button onClick={() => setActiveTab("browse")} style={{ ...css.btnPrimary, margin: "auto" }}>Order Now</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {orders.map(order => (
                  <div key={order._id} style={{ ...css.card, padding: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${T.border}`, paddingBottom: "12px", marginBottom: "12px", flexWrap: "wrap", gap: "10px" }}>
                      <div>
                        <h4 style={{ fontWeight: 700, fontSize: "1rem" }}>{order.restaurant?.name || "Restaurant"}</h4>
                        <p style={{ fontSize: "0.72rem", color: T.dim }}>ID: #{order._id?.slice(-8).toUpperCase()} • {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                      </div>
                      <div>
                        <span
                          style={{
                            padding: "4px 10px", borderRadius: "99px", fontSize: "0.7rem", fontWeight: 700,
                            background: order.status === "Delivered" ? "rgba(34,197,94,0.12)" : order.status === "Cancelled" ? "rgba(226,55,68,0.12)" : "rgba(245,158,11,0.12)",
                            color: order.status === "Delivered" ? T.green : order.status === "Cancelled" ? T.red : T.yellow,
                            border: `1px solid ${order.status === "Delivered" ? "rgba(34,197,94,0.25)" : order.status === "Cancelled" ? "rgba(226,55,68,0.25)" : "rgba(245,158,11,0.25)"}`
                          }}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "14px", marginBottom: "12px" }}>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "4px" }}>ORDERED ITEMS</p>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          {order.items?.map((item, idx) => (
                            <span key={idx} style={{ fontSize: "0.8rem", color: T.muted }}>
                              {item.foodItem?.name || "Item"} × {item.quantity}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "4px" }}>DELIVERED TO</p>
                        <p style={{ fontSize: "0.8rem", color: T.muted, lineHeight: 1.4 }}>{order.deliveryAddress}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: "0.72rem", color: T.dim, marginBottom: "4px" }}>TOTAL AMOUNT</p>
                        <p style={{ fontSize: "1.1rem", fontWeight: 800, color: T.orange }}>₹{order.totalAmount}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ── Cart Drawer Overlay ─────────────────────────────────────────────── */}
      {cartOpen && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }} onClick={() => dispatch(setCartOpen(false))}>
          <div
            style={{ width: "100%", maxWidth: "420px", height: "100%", background: T.surface, borderLeft: `1px solid ${T.border}`, padding: "24px", display: "flex", flexDirection: "column", animation: "slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)" }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${T.border}`, paddingBottom: "16px", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "1.15rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}><Icons.Cart /> Your Cart</h3>
              <button onClick={() => dispatch(setCartOpen(false))} style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}`, color: T.muted, width: "32px", height: "32px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icons.Close /></button>
            </div>

            {cartError && (
              <div style={{ background: "rgba(226,55,68,0.1)", border: "1px solid rgba(226,55,68,0.3)", padding: "10px 14px", borderRadius: "8px", color: "#ff6b7a", fontSize: "0.8rem", marginBottom: "14px" }}>
                ⚠️ {cartError}
              </div>
            )}

            {cart?.items?.length === 0 ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", color: T.dim }}>
                <span style={{ fontSize: "3rem" }}>🛒</span>
                <p>Your cart is empty.</p>
                <button onClick={() => dispatch(setCartOpen(false))} style={css.btnGhost}>Start Browsing</button>
              </div>
            ) : (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                {cart?.restaurant && (
                  <p style={{ fontSize: "0.8rem", color: T.dim, marginBottom: "14px" }}>Ordering from <span style={{ color: T.orange, fontWeight: 600 }}>{cart.restaurant.name}</span></p>
                )}

                {/* Items List */}
                <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px", paddingRight: "6px", marginBottom: "20px" }}>
                  {cart?.items?.map(item => (
                    <div key={item.foodItem?._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", border: `1px solid ${T.border}`, padding: "12px", borderRadius: "12px" }}>
                      <div style={{ flex: 1, marginRight: "10px" }}>
                        <h5 style={{ fontWeight: 600, fontSize: "0.85rem", marginBottom: "2px" }}>{item.foodItem?.name || "Item"}</h5>
                        <span style={{ fontSize: "0.85rem", color: T.orange, fontWeight: 700 }}>₹{item.foodItem?.price}</span>
                      </div>
                      
                      {/* Qty controls */}
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", background: "rgba(255,255,255,0.04)", borderRadius: "8px", border: `1px solid ${T.border}`, padding: "4px 8px" }}>
                        <button onClick={() => handleQuantityUpdate(item.foodItem?._id, item.quantity, -1)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", display: "flex", alignItems: "center" }}><Icons.Minus /></button>
                        <span style={{ fontSize: "0.85rem", fontWeight: 700, minWidth: "16px", textAlign: "center" }}>{item.quantity}</span>
                        <button onClick={() => handleQuantityUpdate(item.foodItem?._id, item.quantity, 1)} style={{ background: "none", border: "none", color: T.muted, cursor: "pointer", display: "flex", alignItems: "center" }}><Icons.Plus /></button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Place Order form */}
                <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "16px", fontSize: "0.95rem" }}>
                    <span style={{ color: T.muted, fontWeight: 500 }}>Subtotal</span>
                    <span style={{ fontWeight: 800, color: T.orange, fontSize: "1.1rem" }}>₹{cartSubtotal}</span>
                  </div>

                  {successOrder ? (
                    <div style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", padding: "14px", borderRadius: "10px", color: T.green, textAlign: "center", fontSize: "0.85rem", animation: "scaleIn 0.2s both" }}>
                      🎉 Order placed successfully! Redirecting...
                    </div>
                  ) : (
                    <form onSubmit={handlePlaceOrder}>
                      <div style={{ marginBottom: "14px" }}>
                        <label style={{ display: "block", fontSize: "0.78rem", color: T.muted, marginBottom: "6px", fontWeight: 500 }}>DELIVERY ADDRESS</label>
                        <input
                          type="text"
                          required
                          placeholder="Enter your complete delivery address"
                          value={address}
                          onChange={e => setAddress(e.target.value)}
                          style={{ ...css.input }}
                          onFocus={e => e.target.style.borderColor = T.orange}
                          onBlur={e => e.target.style.borderColor = T.border}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={orderSubmitting}
                        style={{ ...css.btnPrimary, width: "100%", padding: "12px", borderRadius: "12px" }}
                      >
                        {orderSubmitting ? "Placing Order..." : "Place Order"} <Icons.ArrowRight />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Authentication Required Alert Modal ────────────────────────────── */}
      {showAuthAlert && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)", zIndex: 1100, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: "24px", padding: "30px", width: "100%", maxWidth: "420px", textAlign: "center", animation: "scaleIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) both" }}>
            <div style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(252,128,25,0.12)", border: "1px solid rgba(252,128,25,0.3)", display: "flex", alignItems: "center", justifyContent: "center", color: T.orange, margin: "0 auto 16px" }}>
              <Icons.User />
            </div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text, marginBottom: "8px" }}>Authentication Required</h3>
            <p style={{ fontSize: "0.85rem", color: T.muted, marginBottom: "24px", lineHeight: 1.5 }}>
              Please sign in or create a free Swiggy account to place orders, manage your cart, and view your complete order history.
            </p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => dispatch(setAuthRequiredAlert(false))}
                style={{ ...css.btnGhost, flex: 1, justifyContent: "center" }}
              >
                Cancel
              </button>
              <button
                onClick={() => { dispatch(setAuthRequiredAlert(false)); navigate("/login"); }}
                style={{ ...css.btnPrimary, flex: 1, borderRadius: "10px" }}
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Custom Styles & Animations ────────────────────────────────────── */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #0f0f1a; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(#FC8019,#E23744); border-radius: 99px; }

        .hero-banner {
          background: linear-gradient(135deg, rgba(252,128,25,0.12), rgba(226,55,68,0.06));
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 24px;
          padding: 40px;
          margin-bottom: 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          overflow: hidden;
        }
        .hero-content {
          max-width: 550px;
          z-index: 10;
        }
        .hero-image {
          max-width: 320px;
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.5);
          z-index: 10;
          display: block;
        }
        .cuisine-btn {
          padding: 10px 20px;
          border-radius: 99px;
          font-size: 0.825rem;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          color: rgba(255,255,255,0.6);
          font-family: 'Inter', sans-serif;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }
        .cuisine-btn.active {
          border-color: #FC8019;
          background: rgba(252,128,25,0.12);
          color: #FC8019;
          box-shadow: 0 4px 12px rgba(252,128,25,0.2);
        }
        .cuisine-btn:hover:not(.active) {
          border-color: rgba(255,255,255,0.2);
          background: rgba(255,255,255,0.07);
          color: #fff;
        }
        .res-card {
          background: #13131f;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .res-card:hover {
          border-color: rgba(252,128,25,0.4);
          transform: translateY(-6px);
          box-shadow: 0 12px 30px rgba(0,0,0,0.4);
        }
        .res-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .res-card:hover .res-card-img {
          transform: scale(1.08);
        }
        .food-card {
          background: #13131f;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .food-card:hover {
          border-color: rgba(252,128,25,0.4);
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        }
        .food-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .food-card:hover .food-card-img {
          transform: scale(1.08);
        }
        .grad-brand-text {
            background: linear-gradient(135deg, ${T.orange}, ${T.red});
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
      `}</style>

    </div>
  );
};

export default CustomerPage;
