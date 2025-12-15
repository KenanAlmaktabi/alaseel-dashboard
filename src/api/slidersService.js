import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";


export const getSliders= async (token, params = {}) => {
    try {
        if (typeof params.status === 'boolean') {
            params.status = params.status ? 1 : 0;
        }

        const response = await axios.get(`${API_BASE_URL}/admin_sliders`, {
            headers: {
                Authorization: `Bearer ${token}`,
            }, params: {
                ...params,
                page: params.page || 1,
                size: params.size || 10,
                status: params.status !== undefined ? params.status : undefined,
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching sliders:', error);
        throw error;
    }
};

export const createSlider = async (token, sliderData) => {
    try {
        const formData = new FormData();


        formData.append('status', sliderData.status || 1);

        if (sliderData.image) {
            formData.append('image', sliderData.image);
        }
        const response = await axios.post(`${API_BASE_URL}/admin_sliders`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
               
                'Accept': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error creating slider:', error);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
        throw error;
    }
};

export const updateSlider = async (token, sliderId, sliderData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin_sliders/${sliderId}`, sliderData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error updating slider:', error);
        throw error;
    }
};

export const deleteSlider = async (token, sliderId) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/admin_sliders/${sliderId}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error deleting slider:', error);
        throw error;
    }
};