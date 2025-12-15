import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const getVisits = async (token, params = {}) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/admin/visits/all`, {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      
     
      console.log('Visits API Response:', response);
      
      
      if (!response.data) {
        throw new Error('Invalid API response structure');
      }
      
      return {
        data: {
          items: response.data.data || response.data.items || response.data,
          pagination: response.data.pagination || {
            total: response.data.total || 0
          }
        }
      };
    } catch (error) {
      console.error('Error fetching visits:', error);
      throw error;
    }
  };

export const getVisitsForRegion = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/visits/all`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        ...params,
        page: params.page || 1,
        size: params.size || 10,
        region_id: params.region_id || undefined
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching visits:', error);
    throw error;
  }
};