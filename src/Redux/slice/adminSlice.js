import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as adminApi from "../../api/adminApi";

// ── Async Thunks ─────────────────────────────────────────────────────────────

// Users
export const fetchUsers = createAsyncThunk(
  "admin/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAllUsers();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
    }
  }
);

export const blockUserThunk = createAsyncThunk(
  "admin/blockUser",
  async (id, { rejectWithValue }) => {
    try {
      const res = await adminApi.blockUser(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to block user");
    }
  }
);

export const unblockUserThunk = createAsyncThunk(
  "admin/unblockUser",
  async (id, { rejectWithValue }) => {
    try {
      const res = await adminApi.unblockUser(id);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to unblock user");
    }
  }
);

// Restaurants
export const fetchAllRestaurants = createAsyncThunk(
  "admin/fetchAllRestaurants",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAllRestaurants();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch restaurants");
    }
  }
);

export const deleteRestaurantThunk = createAsyncThunk(
  "admin/deleteRestaurant",
  async (id, { rejectWithValue }) => {
    try {
      await adminApi.deleteRestaurant(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete restaurant");
    }
  }
);

// Orders
export const fetchAllOrders = createAsyncThunk(
  "admin/fetchAllOrders",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAllOrders();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch orders");
    }
  }
);

// Categories
export const fetchCategories = createAsyncThunk(
  "admin/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAllCategories();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch categories");
    }
  }
);

export const createCategoryThunk = createAsyncThunk(
  "admin/createCategory",
  async (name, { rejectWithValue }) => {
    try {
      const res = await adminApi.createCategory(name);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create category");
    }
  }
);

export const updateCategoryThunk = createAsyncThunk(
  "admin/updateCategory",
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const res = await adminApi.updateCategory(id, name);
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update category");
    }
  }
);

export const deleteCategoryThunk = createAsyncThunk(
  "admin/deleteCategory",
  async (id, { rejectWithValue }) => {
    try {
      await adminApi.deleteCategory(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete category");
    }
  }
);

// Analytics
export const fetchAnalytics = createAsyncThunk(
  "admin/fetchAnalytics",
  async (_, { rejectWithValue }) => {
    try {
      const res = await adminApi.getAnalytics();
      return res.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch analytics");
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    users: [],
    usersLoading: false,
    usersError: null,

    restaurants: [],
    restaurantsLoading: false,
    restaurantsError: null,

    orders: [],
    ordersLoading: false,
    ordersError: null,

    categories: [],
    categoriesLoading: false,
    categoriesError: null,

    analytics: null,
    analyticsLoading: false,
    analyticsError: null,

    activeTab: "analytics",
  },
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    clearAdminErrors: (state) => {
      state.usersError = null;
      state.restaurantsError = null;
      state.ordersError = null;
      state.categoriesError = null;
      state.analyticsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Users
      .addCase(fetchUsers.pending, (s) => { s.usersLoading = true; s.usersError = null; })
      .addCase(fetchUsers.fulfilled, (s, a) => { s.usersLoading = false; s.users = a.payload; })
      .addCase(fetchUsers.rejected, (s, a) => { s.usersLoading = false; s.usersError = a.payload; })

      .addCase(blockUserThunk.fulfilled, (s, a) => {
        const idx = s.users.findIndex(u => u._id === a.payload._id);
        if (idx !== -1) s.users[idx] = a.payload;
      })
      .addCase(blockUserThunk.rejected, (s, a) => { s.usersError = a.payload; })

      .addCase(unblockUserThunk.fulfilled, (s, a) => {
        const idx = s.users.findIndex(u => u._id === a.payload._id);
        if (idx !== -1) s.users[idx] = a.payload;
      })
      .addCase(unblockUserThunk.rejected, (s, a) => { s.usersError = a.payload; })

      // Restaurants
      .addCase(fetchAllRestaurants.pending, (s) => { s.restaurantsLoading = true; s.restaurantsError = null; })
      .addCase(fetchAllRestaurants.fulfilled, (s, a) => { s.restaurantsLoading = false; s.restaurants = a.payload; })
      .addCase(fetchAllRestaurants.rejected, (s, a) => { s.restaurantsLoading = false; s.restaurantsError = a.payload; })

      .addCase(deleteRestaurantThunk.fulfilled, (s, a) => {
        s.restaurants = s.restaurants.filter(r => r._id !== a.payload);
      })
      .addCase(deleteRestaurantThunk.rejected, (s, a) => { s.restaurantsError = a.payload; })

      // Orders
      .addCase(fetchAllOrders.pending, (s) => { s.ordersLoading = true; s.ordersError = null; })
      .addCase(fetchAllOrders.fulfilled, (s, a) => { s.ordersLoading = false; s.orders = a.payload; })
      .addCase(fetchAllOrders.rejected, (s, a) => { s.ordersLoading = false; s.ordersError = a.payload; })

      // Categories
      .addCase(fetchCategories.pending, (s) => { s.categoriesLoading = true; s.categoriesError = null; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categoriesLoading = false; s.categories = a.payload; })
      .addCase(fetchCategories.rejected, (s, a) => { s.categoriesLoading = false; s.categoriesError = a.payload; })

      .addCase(createCategoryThunk.fulfilled, (s, a) => {
        s.categories.unshift(a.payload);
      })
      .addCase(createCategoryThunk.rejected, (s, a) => { s.categoriesError = a.payload; })

      .addCase(updateCategoryThunk.fulfilled, (s, a) => {
        const idx = s.categories.findIndex(c => c._id === a.payload._id);
        if (idx !== -1) s.categories[idx] = a.payload;
      })
      .addCase(updateCategoryThunk.rejected, (s, a) => { s.categoriesError = a.payload; })

      .addCase(deleteCategoryThunk.fulfilled, (s, a) => {
        s.categories = s.categories.filter(c => c._id !== a.payload);
      })
      .addCase(deleteCategoryThunk.rejected, (s, a) => { s.categoriesError = a.payload; })

      // Analytics
      .addCase(fetchAnalytics.pending, (s) => { s.analyticsLoading = true; s.analyticsError = null; })
      .addCase(fetchAnalytics.fulfilled, (s, a) => { s.analyticsLoading = false; s.analytics = a.payload; })
      .addCase(fetchAnalytics.rejected, (s, a) => { s.analyticsLoading = false; s.analyticsError = a.payload; });
  },
});

export const { setActiveTab, clearAdminErrors } = adminSlice.actions;

// Selectors
export const selectUsers = (s) => s.admin.users;
export const selectUsersLoading = (s) => s.admin.usersLoading;
export const selectUsersError = (s) => s.admin.usersError;

export const selectRestaurants = (s) => s.admin.restaurants;
export const selectRestaurantsLoading = (s) => s.admin.restaurantsLoading;
export const selectRestaurantsError = (s) => s.admin.restaurantsError;

export const selectOrders = (s) => s.admin.orders;
export const selectOrdersLoading = (s) => s.admin.ordersLoading;
export const selectOrdersError = (s) => s.admin.ordersError;

export const selectCategories = (s) => s.admin.categories;
export const selectCategoriesLoading = (s) => s.admin.categoriesLoading;
export const selectCategoriesError = (s) => s.admin.categoriesError;

export const selectAnalytics = (s) => s.admin.analytics;
export const selectAnalyticsLoading = (s) => s.admin.analyticsLoading;
export const selectAnalyticsError = (s) => s.admin.analyticsError;

export const selectActiveTab = (s) => s.admin.activeTab;

export default adminSlice.reducer;
