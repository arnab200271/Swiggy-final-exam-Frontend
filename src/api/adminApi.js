import axiosInstance from "./axiosInstance/AxiosInstance";
import { end_point } from "./api_url/api_url";

// User Management
export const getAllUsers = () =>
  axiosInstance.get(end_point.adminUsers);

export const blockUser = (id) =>
  axiosInstance.put(end_point.adminBlockUser.replace(":id", id));

export const unblockUser = (id) =>
  axiosInstance.put(end_point.adminUnblockUser.replace(":id", id));

// Restaurant Management
export const getAllRestaurants = () =>
  axiosInstance.get(end_point.adminRestaurants);

export const deleteRestaurant = (id) =>
  axiosInstance.delete(end_point.adminDeleteRestaurant.replace(":id", id));

// Order Management
export const getAllOrders = () =>
  axiosInstance.get(end_point.adminOrders);

// Category Management
export const createCategory = (name) =>
  axiosInstance.post(end_point.adminCategories, { name });

export const getAllCategories = () =>
  axiosInstance.get(end_point.adminCategories);

export const updateCategory = (id, name) =>
  axiosInstance.put(end_point.adminCategoryDetail.replace(":id", id), { name });

export const deleteCategory = (id) =>
  axiosInstance.delete(end_point.adminCategoryDetail.replace(":id", id));

// Analytics Dashboard
export const getAnalytics = () =>
  axiosInstance.get(end_point.adminAnalytics);
