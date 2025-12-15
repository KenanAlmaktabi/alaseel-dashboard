import axios from 'axios';
import { API_BASE_URL } from "../config/server_config";

export const getDriverReports = async (token, params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/delivery_orders_report/trips`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          page: params.page || 1,
          size: params.size || 10,
          ...params
        }
      });
      

      return {
        data: {
          items: response.data.data.items || response.data.data,
          pagination: response.data.data.pagination || {
            total: response.data.data.total || 0,
            current_page: params.page || 1,
            per_page: params.size || 10,
            last_page: Math.ceil((response.data.data.total || 0) / (params.size || 10))
          }
        }
      };
    } catch (error) {
      console.error('Error fetching driver reports:', error);
      throw error;
    }
  };

export const getDriverReportDetails = async (token, tripId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/delivery_orders_report/trips/${tripId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching driver report details:', error);
    throw error;
  }
};

export const getDriversList = async (token) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/drivers`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error fetching drivers list:', error);
    throw error;
  }
};