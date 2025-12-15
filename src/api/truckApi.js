import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const getTrucks = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/cars`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        ...params,
        name: params.name || undefined,
        license_plate: params.license_plate || undefined,
        admin_id: params.admin_id || undefined,
        status: params.status !== undefined ? params.status : undefined,
        size: params.size || 10,
        page: params.page || 1,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching trucks:', error);
    throw error;
  }
};

export const addTruck = async (token, truckData) => {
  try {
    const formData = new FormData();

    formData.append('license_plate', truckData.license_plate);
    formData.append('name', truckData.name);
    formData.append('status', truckData.status || 1);
    formData.append('weight_capacity', truckData.weight_capacity);
    formData.append('volume_capacity', truckData.volume_capacity);
    formData.append('cluster_id', truckData.cluster_id);

    
    if (truckData.admin_id !== undefined) {
      formData.append('admin_id', truckData.admin_id);
    }

    if (truckData.image) {
      formData.append('image', truckData.image);
    }

    const response = await axios.post(`${API_BASE_URL}/cars`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error adding truck:', error);
    throw error;
  }
};

export const updateTruck = async (token, truckId, truckData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/cars/${truckId}`, truckData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error updating truck:', error);
    throw error;
  }
};