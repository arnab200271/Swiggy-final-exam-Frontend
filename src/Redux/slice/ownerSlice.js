import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as ownerApi from "../../api/ownerApi";

// ── Async Thunks ─────────────────────────────────────────────────────────────

// Restaurant
export const fetchMyRestaurants = createAsyncThunk(
  "owner/fetchRestaurants",
  async (_, { rejectWithValue }) => {
    try {
      const res = await ownerApi.getMyRestaurants();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch restaurants");
    }
  }
);

export const createRestaurantThunk = createAsyncThunk(
  "owner/createRestaurant",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await ownerApi.createRestaurant(formData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create restaurant");
    }
  }
);

export const updateRestaurantThunk = createAsyncThunk(
  "owner/updateRestaurant",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const res = await ownerApi.updateRestaurant(id, formData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update restaurant");
    }
  }
);

// Food Items
export const fetchMyFoodItems = createAsyncThunk(
  "owner/fetchFoodItems",
  async (_, { rejectWithValue }) => {
    try {
      const res = await ownerApi.getMyFoodItems();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch food items");
    }
  }
);

export const addFoodItemThunk = createAsyncThunk(
  "owner/addFoodItem",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await ownerApi.addFoodItem(formData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to add food item");
    }
  }
);

export const updateFoodItemThunk = createAsyncThunk(
  "owner/updateFoodItem",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const res = await ownerApi.updateFoodItem(id, formData);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update food item");
    }
  }
);

export const deleteFoodItemThunk = createAsyncThunk(
  "owner/deleteFoodItem",
  async (id, { rejectWithValue }) => {
    try {
      await ownerApi.deleteFoodItem(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete food item");
    }
  }
);

// Orders
export const fetchIncomingOrders = createAsyncThunk(
  "owner/fetchOrders",
  async (_, { rejectWithValue }) => {
    try {
      const res = await ownerApi.getIncomingOrders();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch orders");
    }
  }
);

export const updateOrderStatusThunk = createAsyncThunk(
  "owner/updateOrderStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await ownerApi.updateOrderStatus(id, status);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update order");
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────
const ownerSlice = createSlice({
  name: "owner",
  initialState: {
    // Restaurants
    restaurants: [],
    restaurantsLoading: false,
    restaurantError: null,
    // Food Items
    foodItems: [],
    foodLoading: false,
    foodError: null,
    // Orders
    orders: [],
    ordersLoading: false,
    ordersError: null,
    // Active tab
    activeTab: "dashboard",
  },
  reducers: {
    setActiveTab: (state, action) => { state.activeTab = action.payload; },
    clearOwnerErrors: (state) => {
      state.restaurantError = null;
      state.foodError = null;
      state.ordersError = null;
    },
  },
  extraReducers: (builder) => {
    // ── Restaurants ──────────────────────────────────────────────────
    builder
      .addCase(fetchMyRestaurants.pending,  (s) => { s.restaurantsLoading = true; s.restaurantError = null; })
      .addCase(fetchMyRestaurants.fulfilled,(s, a) => { s.restaurantsLoading = false; s.restaurants = a.payload; })
      .addCase(fetchMyRestaurants.rejected, (s, a) => { s.restaurantsLoading = false; s.restaurantError = a.payload; })

      .addCase(createRestaurantThunk.pending,  (s) => { s.restaurantsLoading = true; })
      .addCase(createRestaurantThunk.fulfilled,(s, a) => { s.restaurantsLoading = false; s.restaurants.unshift(a.payload); })
      .addCase(createRestaurantThunk.rejected, (s, a) => { s.restaurantsLoading = false; s.restaurantError = a.payload; })

      .addCase(updateRestaurantThunk.fulfilled,(s, a) => {
        const idx = s.restaurants.findIndex(r => r._id === a.payload._id);
        if (idx !== -1) s.restaurants[idx] = a.payload;
      })
      .addCase(updateRestaurantThunk.rejected,(s, a) => { s.restaurantError = a.payload; })

    // ── Food Items ───────────────────────────────────────────────────
      .addCase(fetchMyFoodItems.pending,  (s) => { s.foodLoading = true; s.foodError = null; })
      .addCase(fetchMyFoodItems.fulfilled,(s, a) => { s.foodLoading = false; s.foodItems = a.payload; })
      .addCase(fetchMyFoodItems.rejected, (s, a) => { s.foodLoading = false; s.foodError = a.payload; })

      .addCase(addFoodItemThunk.fulfilled,(s, a) => { s.foodItems.unshift(a.payload); })
      .addCase(addFoodItemThunk.rejected, (s, a) => { s.foodError = a.payload; })

      .addCase(updateFoodItemThunk.fulfilled,(s, a) => {
        const idx = s.foodItems.findIndex(f => f._id === a.payload._id);
        if (idx !== -1) s.foodItems[idx] = a.payload;
      })
      .addCase(updateFoodItemThunk.rejected,(s, a) => { s.foodError = a.payload; })

      .addCase(deleteFoodItemThunk.fulfilled,(s, a) => {
        s.foodItems = s.foodItems.filter(f => f._id !== a.payload);
      })
      .addCase(deleteFoodItemThunk.rejected,(s, a) => { s.foodError = a.payload; })

    // ── Orders ───────────────────────────────────────────────────────
      .addCase(fetchIncomingOrders.pending,  (s) => { s.ordersLoading = true; s.ordersError = null; })
      .addCase(fetchIncomingOrders.fulfilled,(s, a) => { s.ordersLoading = false; s.orders = a.payload; })
      .addCase(fetchIncomingOrders.rejected, (s, a) => { s.ordersLoading = false; s.ordersError = a.payload; })

      .addCase(updateOrderStatusThunk.fulfilled,(s, a) => {
        const idx = s.orders.findIndex(o => o._id === a.payload._id);
        if (idx !== -1) {
          s.orders[idx].status = a.payload.status;
        }
      })
      .addCase(updateOrderStatusThunk.rejected,(s, a) => { s.ordersError = a.payload; });
  },
});

export const { setActiveTab, clearOwnerErrors } = ownerSlice.actions;

// Selectors
export const selectRestaurants     = s => s.owner.restaurants;
export const selectRestaurantsLoad = s => s.owner.restaurantsLoading;
export const selectRestaurantError = s => s.owner.restaurantError;
export const selectFoodItems       = s => s.owner.foodItems;
export const selectFoodLoading     = s => s.owner.foodLoading;
export const selectFoodError       = s => s.owner.foodError;
export const selectOrders          = s => s.owner.orders;
export const selectOrdersLoading   = s => s.owner.ordersLoading;
export const selectOrdersError     = s => s.owner.ordersError;
export const selectActiveTab       = s => s.owner.activeTab;

export default ownerSlice.reducer;
