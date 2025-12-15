import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const getRegions = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/regions`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        ...params,
        page: params.page || 1,
        size: params.size || 10,
        status: params.status !== undefined ? params.status : undefined,
        cluster_id: params.cluster_id || undefined, 
        name: params.name || undefined
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching regions:', error);
    throw error;
  }
};

export const getRegionsForCluster = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/regions`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        ...params,
        page: params.page || 1,
        size: params.size || 10,

        cluster_id: params.cluster_id || undefined,
        
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching regions:', error);
    throw error;
  }
};

export const createRegion = async (token, regionData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/regions`, regionData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error creating region:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
    throw error;
  }
};

export const updateRegion = async (token, regionId, regionData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/regions/${regionId}`, regionData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error updating region:', error);
    throw error;
  }
};