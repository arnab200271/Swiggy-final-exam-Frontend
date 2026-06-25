import axiosInstance from "./axiosInstance/axiosInstance";
import { end_point } from "./api_url/api_url";

// ── Restaurant APIs ──────────────────────────────────────────────────────────
export const createRestaurant = (formData) =>
  axiosInstance.post(end_point.createRestaurant, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateRestaurant = (id, formData) =>
  axiosInstance.put(
    end_point.updateRestaurant.replace(":id", id),
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

export const getMyRestaurants = () =>
  axiosInstance.get(end_point.getMyRestaurants);

// ── Food Item APIs ───────────────────────────────────────────────────────────
export const addFoodItem = (formData) =>
  axiosInstance.post(end_point.addFoodItem, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateFoodItem = (id, formData) =>
  axiosInstance.put(
    end_point.updateFoodItem.replace(":id", id),
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );

export const deleteFoodItem = (id) =>
  axiosInstance.delete(end_point.deleteFoodItem.replace(":id", id));

export const getMyFoodItems = () =>
  axiosInstance.get(end_point.getMyFoodItems);

// ── Order APIs ───────────────────────────────────────────────────────────────
export const getIncomingOrders = () =>
  axiosInstance.get(end_point.getIncomingOrders);

export const updateOrderStatus = (id, status) =>
  axiosInstance.put(end_point.updateOrderStatus.replace(":id", id), { status });
