import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const getProducts = async (token, params = {}) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin_products`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                ...params,
                name: params.name || undefined,
                category_id: params.category_id || undefined,
                price: params.price || undefined,
                status: params.status !== undefined ? params.status : undefined,
                size: params.size || 10,
                page: params.page || 1,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};

export const getProductById = async (token, productId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin_products/${productId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
};

export const addProduct= async (token, formData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin_products`, formData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error adding product:', error);
        throw error;
    }
};

export const updateProduct = async (token, productId, productData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin_products/${productId}`, productData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
};