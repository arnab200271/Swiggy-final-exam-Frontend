import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as customerApi from "../../api/customerApi";

// ── Mock Data for Unauthenticated Visitors ──────────────────────────────────
export const mockRestaurants = [
  {
    _id: "mock-res-1",
    name: "The Burger Club",
    description: "Gourmet burgers, crispy fries, and thick milkshakes.",
    address: "Downtown Mall, Sector 4",
    cuisine: ["Burgers", "Fast Food", "Snacks"],
    rating: 4.5,
    time: "20-25 mins",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80",
  },
  {
    _id: "mock-res-2",
    name: "Biryani Palace",
    description: "Authentic Hyderabadi biryani and rich Mughlai dishes.",
    address: "Royal Street, Old Quarter",
    cuisine: ["Rice & Biryani", "Indian", "Main Course"],
    rating: 4.8,
    time: "30-35 mins",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
  },
  {
    _id: "mock-res-3",
    name: "Pizza Corner",
    description: "Woodfired pizzas, garlic bread, and fresh pasta.",
    address: "Main Boulevard, High Avenue",
    cuisine: ["Pizza", "Italian", "Starters"],
    rating: 4.3,
    time: "15-20 mins",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80",
  },
  {
    _id: "mock-res-4",
    name: "Sweet Delights",
    description: "Delectable cakes, pastries, waffles, and warm brownies.",
    address: "Pastry Lane, Sweet Town",
    cuisine: ["Desserts", "Bakery"],
    rating: 4.6,
    time: "25-30 mins",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80",
  },
];

export const mockFoodItems = [
  {
    _id: "mock-food-1",
    name: "Crispy Veg Burger",
    description: "Crispy potato patty with cheese, fresh veggies, and signature sauce.",
    price: 129,
    category: "Burgers",
    restaurant: { _id: "mock-res-1", name: "The Burger Club" },
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
  {
    _id: "mock-food-2",
    name: "Special Chicken Biryani",
    description: "Fragrant basmati rice cooked with tender chicken and aromatic spices.",
    price: 299,
    category: "Rice & Biryani",
    restaurant: { _id: "mock-res-2", name: "Biryani Palace" },
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
  {
    _id: "mock-food-3",
    name: "Cheese Margherita Pizza",
    description: "Classic Italian pizza loaded with mozzarella cheese and fresh basil.",
    price: 199,
    category: "Pizza",
    restaurant: { _id: "mock-res-3", name: "Pizza Corner" },
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
  {
    _id: "mock-food-4",
    name: "Chocolate Fudge Cake",
    description: "Rich, double-layer chocolate cake with warm chocolate fudge glaze.",
    price: 149,
    category: "Desserts",
    restaurant: { _id: "mock-res-4", name: "Sweet Delights" },
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
  {
    _id: "mock-food-5",
    name: "Paneer Butter Masala",
    description: "Cubes of fresh cottage cheese simmered in a creamy tomato sauce.",
    price: 249,
    category: "Main Course",
    restaurant: { _id: "mock-res-2", name: "Biryani Palace" },
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
  {
    _id: "mock-food-6",
    name: "Garlic Breadsticks",
    description: "Baked breadsticks brushed with savory garlic butter.",
    price: 99,
    category: "Starters",
    restaurant: { _id: "mock-res-3", name: "Pizza Corner" },
    image: "https://images.unsplash.com/photo-1544982503-9f984c14501a?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
  },
];

// ── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchRestaurants = createAsyncThunk(
  "customer/fetchRestaurants",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("swiggy_token");
      if (!token) return mockRestaurants; // Return mock if not authenticated
      const res = await customerApi.getPublicRestaurants();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch restaurants");
    }
  }
);

export const fetchFoodItems = createAsyncThunk(
  "customer/fetchFoodItems",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("swiggy_token");
      if (!token) return mockFoodItems; // Return mock if not authenticated
      const res = await customerApi.getFoodItems();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch food items");
    }
  }
);

export const fetchCart = createAsyncThunk(
  "customer/fetchCart",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("swiggy_token");
      if (!token) return { items: [], restaurant: null };
      const res = await customerApi.getCart();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch cart");
    }
  }
);

export const addToCartThunk = createAsyncThunk(
  "customer/addToCart",
  async ({ foodItemId, quantity }, { rejectWithValue }) => {
    try {
      const res = await customerApi.addToCart(foodItemId, quantity);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to add to cart");
    }
  }
);

export const updateCartItemThunk = createAsyncThunk(
  "customer/updateCartItem",
  async ({ foodItemId, quantity }, { rejectWithValue }) => {
    try {
      const res = await customerApi.updateCartItem(foodItemId, quantity);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update cart");
    }
  }
);

export const removeFromCartThunk = createAsyncThunk(
  "customer/removeFromCart",
  async (foodItemId, { rejectWithValue }) => {
    try {
      const res = await customerApi.removeFromCart(foodItemId);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to remove from cart");
    }
  }
);

export const clearCartThunk = createAsyncThunk(
  "customer/clearCart",
  async (_, { rejectWithValue }) => {
    try {
      const res = await customerApi.clearCart();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to clear cart");
    }
  }
);

export const placeOrderThunk = createAsyncThunk(
  "customer/placeOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const res = await customerApi.placeOrder(orderData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to place order");
    }
  }
);

export const fetchOrderHistory = createAsyncThunk(
  "customer/fetchOrderHistory",
  async (_, { rejectWithValue }) => {
    try {
      const res = await customerApi.getOrderHistory();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch order history");
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const customerSlice = createSlice({
  name: "customer",
  initialState: {
    restaurants: [],
    restaurantsLoading: false,
    restaurantsError: null,

    foodItems: [],
    foodLoading: false,
    foodError: null,

    cart: { items: [], restaurant: null },
    cartLoading: false,
    cartError: null,

    orders: [],
    ordersLoading: false,
    ordersError: null,

    searchQuery: "",
    selectedCuisine: "All",
    cartOpen: false,
    authRequiredAlert: false, // Flag to show popup
  },
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCuisine: (state, action) => {
      state.selectedCuisine = action.payload;
    },
    setCartOpen: (state, action) => {
      state.cartOpen = action.payload;
    },
    setAuthRequiredAlert: (state, action) => {
      state.authRequiredAlert = action.payload;
    },
    clearCustomerErrors: (state) => {
      state.restaurantsError = null;
      state.foodError = null;
      state.cartError = null;
      state.ordersError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Restaurants
      .addCase(fetchRestaurants.pending, (state) => {
        state.restaurantsLoading = true;
        state.restaurantsError = null;
      })
      .addCase(fetchRestaurants.fulfilled, (state, action) => {
        state.restaurantsLoading = false;
        state.restaurants = action.payload;
      })
      .addCase(fetchRestaurants.rejected, (state, action) => {
        state.restaurantsLoading = false;
        state.restaurantsError = action.payload;
      })

      // Food Items
      .addCase(fetchFoodItems.pending, (state) => {
        state.foodLoading = true;
        state.foodError = null;
      })
      .addCase(fetchFoodItems.fulfilled, (state, action) => {
        state.foodLoading = false;
        state.foodItems = action.payload;
      })
      .addCase(fetchFoodItems.rejected, (state, action) => {
        state.foodLoading = false;
        state.foodError = action.payload;
      })

      // Cart
      .addCase(fetchCart.pending, (state) => {
        state.cartLoading = true;
        state.cartError = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.cartLoading = false;
        state.cart = action.payload || { items: [], restaurant: null };
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.cartLoading = false;
        state.cartError = action.payload;
      })

      // Add to Cart
      .addCase(addToCartThunk.pending, (state) => {
        state.cartLoading = true;
      })
      .addCase(addToCartThunk.fulfilled, (state, action) => {
        state.cartLoading = false;
        state.cart = action.payload;
      })
      .addCase(addToCartThunk.rejected, (state, action) => {
        state.cartLoading = false;
        state.cartError = action.payload;
      })

      // Update Cart
      .addCase(updateCartItemThunk.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(updateCartItemThunk.rejected, (state, action) => {
        state.cartError = action.payload;
      })

      // Remove from Cart
      .addCase(removeFromCartThunk.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(removeFromCartThunk.rejected, (state, action) => {
        state.cartError = action.payload;
      })

      // Clear Cart
      .addCase(clearCartThunk.fulfilled, (state, action) => {
        state.cart = action.payload || { items: [], restaurant: null };
      })
      .addCase(clearCartThunk.rejected, (state, action) => {
        state.cartError = action.payload;
      })

      // Place Order
      .addCase(placeOrderThunk.pending, (state) => {
        state.ordersLoading = true;
      })
      .addCase(placeOrderThunk.fulfilled, (state) => {
        state.ordersLoading = false;
        state.cart = { items: [], restaurant: null }; // Cart is cleared automatically upon order placement
      })
      .addCase(placeOrderThunk.rejected, (state, action) => {
        state.ordersLoading = false;
        state.ordersError = action.payload;
      })

      // Order History
      .addCase(fetchOrderHistory.pending, (state) => {
        state.ordersLoading = true;
        state.ordersError = null;
      })
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrderHistory.rejected, (state, action) => {
        state.ordersLoading = false;
        state.ordersError = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedCuisine,
  setCartOpen,
  setAuthRequiredAlert,
  clearCustomerErrors,
} = customerSlice.actions;

// Selectors
export const selectRestaurants = (s) => s.customer.restaurants;
export const selectRestaurantsLoad = (s) => s.customer.restaurantsLoading;
export const selectRestaurantsError = (s) => s.customer.restaurantsError;

export const selectFoodItems = (s) => s.customer.foodItems;
export const selectFoodLoading = (s) => s.customer.foodLoading;
export const selectFoodError = (s) => s.customer.foodError;

export const selectCart = (s) => s.customer.cart;
export const selectCartLoading = (s) => s.customer.cartLoading;
export const selectCartError = (s) => s.customer.cartError;

export const selectOrders = (s) => s.customer.orders;
export const selectOrdersLoading = (s) => s.customer.ordersLoading;
export const selectOrdersError = (s) => s.customer.ordersError;

export const selectSearchQuery = (s) => s.customer.searchQuery;
export const selectSelectedCuisine = (s) => s.customer.selectedCuisine;
export const selectCartOpen = (s) => s.customer.cartOpen;
export const selectAuthRequiredAlert = (s) => s.customer.authRequiredAlert;

export default customerSlice.reducer;
