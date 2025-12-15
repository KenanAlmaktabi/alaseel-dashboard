import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";


export const getOffers = async (token, params = {}) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin_offers`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                ...params,
                name: params.name || undefined,
                type: params.type || undefined,
                status: params.status !== undefined ? params.status : undefined,
                size: params.size || 10,
                page: params.page || 1,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching offers:', error);
        throw error;
    }
};

export const addOffer = async (token, offerData) => {
    try {

        const response = await axios.post(`${API_BASE_URL}/admin_offers`, offerData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error adding offer:', error);
        throw error;
    }
};

export const updateOffer = async (token, offerId, offerData) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/admin_offers/${offerId}`, offerData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error updating offer:', error);
        throw error;
    }
};

export const getOfferById = async (token, offerId) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/admin_offers/${offerId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching offer:', error);
        throw error;
    }
};