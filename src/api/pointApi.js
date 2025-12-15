import axios from 'axios';

const API_BASE_URL = 'https://alassel.de/api';

export const getPoints = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/point-rules`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        status: params.status,
        page: params.page,
        per_page: params.size,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};

export const addPoint = async (token, data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/point-rules`, data, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const updatePoint = async (token, id, data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/point-rules/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error.response ? error.response.data : error.message;
  }
};