import axios from 'axios';

import {API_BASE_URL} from "../config/server_config";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}` 
  }
});

export const getClustersStoresCount = async () => {
  try {
    const response = await api.get('/admin_dash/get_clusters_stores_count');
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to fetch data');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    
    if (error.response?.status === 401) {
      
      window.location.href = '/login';
    }
    
    throw error;
  }
};


export const getOrdersSummary = async () => {
  try {
    const response = await api.get('/admin_dash/get_orders_summary');
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to fetch orders data');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    
    throw error;
  }
};


export const getRegionsOrdersCount = async () => {
  try {
    const response = await api.get('/admin_dash/get_regions_orders_count');
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to fetch regions orders data');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    
    throw error;
  }
};

export const getStatusOrdersCount = async () => {
  try {
    const response = await api.get('/admin_dash/get_status_orders_count');
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to fetch orders status data');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    
    throw error;
  }
};


export const getOrdersStats = async () => {
  try {
    const response = await api.get('/admin_dash/get_static_statistics');
    
    if (response.data.status !== 1) {
      throw new Error(response.data.message || 'Failed to fetch orders stats');
    }
    
    return response.data.data;
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      window.location.href = '/login';
    }
    
    throw error;
  }
};