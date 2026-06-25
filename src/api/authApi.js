import axiosInstance from "./axiosInstance/axiosInstance";
import { end_point } from "./api_url/api_url";

/**
 * Register a new user
 * @param {{ name: string, email: string, password: string, role: string }} data
 */
export const registerUser = async (data) => {
  const response = await axiosInstance.post(end_point.register, data);
  return response.data;
};

/**
 * Verify OTP after registration
 * @param {{ email: string, otp: string }} data
 */
export const verifyOtp = async (data) => {
  const response = await axiosInstance.post(end_point.verify, data);
  return response.data;
};

/**
 * Login existing user
 * @param {{ email: string, password: string }} data
 */
export const loginUser = async (data) => {
  const response = await axiosInstance.post(end_point.login, data);
  return response.data;
};
