import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";


export const getCategories = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/categories`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        ...params,
        name: params.name || '',
        status: params.status !== undefined?params.status:undefined ,
        size: params.size || 10,
        page: params.page || 1,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};
export const addCategory = async (token, categoryData) => {
  try {
    const formData = new FormData();
    
  
    formData.append('name', categoryData.name);
    formData.append('description', categoryData.description);
    formData.append('status', categoryData.status || 1); 
    
    
    if (categoryData.image) {
      formData.append('image', categoryData.image);
    }

    const response = await axios.post(`${API_BASE_URL}/categories`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error adding category:', error);
    throw error;
  }
};
export const updateCategory = async (token, categoryId, updateData) => {
  try {
    const formData = new FormData();
    

    formData.append('name', updateData.name);
    formData.append('description', updateData.description);
    formData.append('status', updateData.status ? 1:0);
    
  
    if (updateData.image instanceof File) {
      formData.append('image', updateData.image);
    }

    const response = await axios.post(`${API_BASE_URL }/categories/${categoryId}`, formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('API Update Error:', {
      status: error.response?.status,
      data: error.response?.data,
      headers: error.response?.headers
    });
    throw error;
  }
};