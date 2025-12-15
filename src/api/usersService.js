import axios from 'axios';
import {API_BASE_URL} from "../config/server_config";

export const createAdmin = async (token, adminData) => {
  try {
    const formData = new FormData();
    formData.append('name', adminData.name);
    formData.append('email', adminData.email);
    formData.append('phone', adminData.phone);
    formData.append('status', adminData.status || 1);

    if (adminData.image) {
      formData.append('image', adminData.image);
    }

    console.log("Form Data ", formData.get('image'))
    const response = await axios.post(`${API_BASE_URL}/admin/register`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error creating sub-admin:', error);
    throw error;
  }
};

export const createSalesRep = async (token, salesRepData) => {
  try {
    const formData = new FormData();
    formData.append('name', salesRepData.name);
    formData.append('email', salesRepData.email);
    formData.append('phone', salesRepData.phone);
    formData.append('status', salesRepData.status || 1);
  

    salesRepData.regions.forEach(regionId => {
      formData.append('regions[]', regionId);
    });
   
  

    if (salesRepData.image) {
      formData.append('image', salesRepData.image);
    }

    console.log("Form Data ", formData.get('name'))
    console.log("Form Data ", formData.get('email'))
    console.log("Form Data ", formData.get('phone'))
    console.log("Form Data ", formData.get('status'))
    console.log("Form Data ", formData.get('image'))

    const response = await axios.post(`${API_BASE_URL}/admin/register_seller`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error creating sales representative:', error);
    throw error;
  }
};

export const createDriver = async (token, driverData) => {
  try {
    const formData = new FormData();
    formData.append('name', driverData.name);
    formData.append('email', driverData.email);
    formData.append('phone', driverData.phone);
    formData.append('status', driverData.status || 1);
    formData.append('car_id', driverData.carId );


    if (driverData.image) {
      formData.append('image', driverData.image);
    }

    console.log("Form Data ", formData.get('name'))
    console.log("Form Data ", formData.get('email'))
    console.log("Form Data ", formData.get('phone'))
    console.log("Form Data ", formData.get('status'))
    console.log("Form Data ", formData.get('image'))
    console.log("Form Data ", formData.get('car_id'))

    const response = await axios.post(`${API_BASE_URL}/admin/register_driver`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error creating driver:', error);
    throw error;
  }
};

export const getUsers = async (token, params = {}) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/get_admins`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        ...params,
        name: params.name || undefined,
        phone: params.phone || undefined,
        role_id: params.role_id || undefined,
        status: params.status !== undefined ? params.status : undefined,
        size: params.size || 10,
        page: params.page || 1,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

export const getUserById = async (token, userId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin/${userId}`, {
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

export const getStores = async (token, params = {}) => {
  const stores = {
    region_id : params.region_id,
    status: params.status
  }
  try {

    const response = await axios.get(`${API_BASE_URL}/admin_stores`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        ...params,
        name: params.name || undefined,
        email: params.email || undefined,
        'stores.region_id': params.region_id || undefined,
        'stores.status': params.status !== undefined ? params.status : undefined,
        size: params.size || 10,
        page: params.page || 1,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching stores:', error);
    throw error;
  }
};

export const getStoreById = async (token, storeId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/admin_stores/${storeId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching store:', error);
    throw error;
  }
};

export const updateSellerRegions = async (token , updatedData)=>{
  try {
    const response = await axios.post(`${API_BASE_URL}/admin/update_seller_regions`, updatedData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('خطأ في تحديث مناطق المندوب:', error);
    throw error;
  }}