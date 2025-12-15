import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const assignRole = async (token , data) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/roles/9/assign-admins`,data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error assign role:', error);
        throw error;
    }
};

export const getRoles = async (token, params = {}) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/roles`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                ...params,
                name: params.name || undefined,
                size: params.size || 10,
                page: params.page || 1,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching roles:', error);
        throw error;
    }
};