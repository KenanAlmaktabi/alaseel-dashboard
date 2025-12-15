
import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const fetchOrders = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin_orders`, {
        headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            status_id: params.status_id || null,
            user_search: params.user_search || null,
            store_name: params.store_search || null,
            coupon_used: params.coupon_used || null,
            start_date: params.start_date || null,
            end_date: params.end_date || null,
            size: params.size || 15,
            page: params.page || 1,
          },
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching orders:', error);
        throw error;
      }
    };

    export const fetchOrderDetails = async (token, orderId) => {
        try {
          const response = await axios.get(`${API_BASE_URL}/admin_orders/${orderId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          return response.data;
        } catch (error) {
          console.error('Error fetching order details:', error);
          throw error;
        }
};
      
export const acceptOrder = async (token, orderId) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/admin_orders/accept_order`, {
      id: orderId,

    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error accepting order:', error);
    throw error;
  }
};

export const cancelOrder = async (token, orderId) => {
  console.log("the order",orderId)
  try {
    const response = await axios.post(`${API_BASE_URL}/admin_orders/cancel_order`, {
      id: orderId,
    }, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error canceling order:', error);
    throw error;
  }
};