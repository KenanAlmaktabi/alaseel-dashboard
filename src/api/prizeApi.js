import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";


export const getCoupons = async (token, params = {}) => {
  try {

    const response = await axios.get(`${API_BASE_URL}/coupons`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      params: params
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching coupons:', error);
    throw error;
  }
};

export const createCoupon = async (token, couponData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/coupons`, couponData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      validateStatus: (status) => status < 500 
    });
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to create coupon');
    }
    return response.data;
  } catch (error) {
    const apiError = new Error(error.response?.data?.message || error.message);
    apiError.response = error.response;
    throw apiError;
  }
};

export const updateCoupon = async (token, couponId, couponData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/coupons/${couponId}`, couponData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error updating coupon:', error);
    console.error('Error details:', error.response?.data); 
    throw error;
  }
};