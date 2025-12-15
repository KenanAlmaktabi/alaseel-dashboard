import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";


export const getProfile = async (token) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/profile`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching data:', error);
        throw error;
    }
};

export const updateProfile = async (token, updatedData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/edit`, updatedData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error updating profile:', error);
        throw error.response ? error.response.data : new Error('Network Error');
    }
}

export const updatePassword = async (token , updatedData)=>{
    try {
        const response = await axios.post(`${API_BASE_URL}/admin/update_password`, updatedData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('خطأ في تحديث كلمة المرور:', error);
        throw error;
    }
}