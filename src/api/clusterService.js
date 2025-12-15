import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const getClusters = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/clusters`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }, params: {
        ...params,
        page: params.page || 1,
        size: params.size || 10,
        status: params.status !== undefined ? params.status : undefined,
        name: params.name || undefined,
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching clusters:', error);
    throw error;
  }
};

export const createCluster = async (token, clusterData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/clusters`, clusterData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error creating cluster:', error);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
      console.error('Response headers:', error.response.headers);
    }
    throw error;
  }
};

export const updateCluster = async (token, clusterId, clusterData) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/clusters/${clusterId}`, clusterData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error updating cluster:', error);
    throw error;
  }
};