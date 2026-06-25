const base_url = "http://localhost:9898/api/v1";
export const end_point = {
  // ── Auth ──────────────────────────────────────────────────────────
  register: "/register",
  verify:   "/verify",
  login:    "/login",

  // ── Owner — Restaurant ────────────────────────────────────────────
  // POST   /owner/create/restaurants
  // PUT    /owner/restaurants/:id
  // GET    /owner/getmy/restaurants
  createRestaurant: "/owner/create/restaurants",
  updateRestaurant: "/owner/restaurants/:id",
  getMyRestaurants: "/owner/getmy/restaurants",

  // ── Owner — Food Items ────────────────────────────────────────────
  // POST   /owner/food-items
  // PUT    /owner/food-items/:id
  // DELETE /owner/food-items/:id
  // GET    /owner/getmy/food-items
  addFoodItem:    "/owner/food-items",
  updateFoodItem: "/owner/food-items/:id",
  deleteFoodItem: "/owner/food-items/:id",
  getMyFoodItems: "/owner/getmy/food-items",

  // ── Owner — Orders ────────────────────────────────────────────────
  // GET    /owner/getincoming/orders
  // PUT    /owner/orders/:id/status
  getIncomingOrders: "/owner/getincoming/orders",
  updateOrderStatus: "/owner/orders/:id/status",

  // ── Customer — Public ─────────────────────────────────────────────
  getAllRestaurantsPublic: "/customer/restaurants",
  getRestaurantDetails:   "/customer/restaurants/:id",
  foodItems:              "/food-items",

  // ── Customer — Cart ───────────────────────────────────────────────
  getCart:     "/cart",
  addToCart:   "/cart/items",
  removeCart:  "/cart/items/:foodItemId",
  clearCart:   "/clear/cart",

  // ── Customer — Orders ─────────────────────────────────────────────
  placeOrder:   "/orders",
  orderHistory: "/orders",

  // ── Admin ─────────────────────────────────────────────────────────
  adminUsers:             "/admin/users",
  adminBlockUser:         "/admin/users/:id/block",
  adminUnblockUser:       "/admin/users/:id/unblock",
  adminRestaurants:       "/admin/restaurants",
  adminDeleteRestaurant:  "/admin/restaurants/:id",
  adminOrders:            "/admin/orders",
  adminCategories:        "/admin/categories",
  adminCategoryDetail:    "/admin/categories/:id",
  adminAnalytics:         "/admin/analytics",
};

export default base_url;
