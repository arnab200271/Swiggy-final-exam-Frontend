import axiosInstance from "./axiosInstance/AxiosInstance";
import { end_point } from "./api_url/api_url";

export const getPublicRestaurants = () =>
  axiosInstance.get(end_point.getAllRestaurantsPublic);

export const getRestaurantDetails = (id) =>
  axiosInstance.get(end_point.getRestaurantDetails.replace(":id", id));

export const getFoodItems = () =>
  axiosInstance.get(end_point.foodItems);

export const getCart = () =>
  axiosInstance.get(end_point.getCart);

export const addToCart = (foodItemId, quantity = 1) =>
  axiosInstance.post(end_point.addToCart, { foodItemId, quantity });

export const updateCartItem = (foodItemId, quantity) =>
  axiosInstance.put(`/cart/items/${foodItemId}`, { quantity });

export const removeFromCart = (foodItemId) =>
  axiosInstance.delete(`/cart/items/${foodItemId}`);

export const clearCart = () =>
  axiosInstance.delete(end_point.clearCart);

export const placeOrder = (data) =>
  axiosInstance.post(end_point.placeOrder, data);

export const getOrderHistory = () =>
  axiosInstance.get(end_point.orderHistory);
