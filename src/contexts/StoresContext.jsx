import React, {createContext, useEffect, useMemo, useState} from 'react';
import {useAuth} from "./AuthContext";
import {getStores} from "../api/usersService";

export const StoresContext = createContext();

export const StoresProvider = ({ children }) => {
  const [stores, setStores] = useState([]);
  const [totalStores, setTotalStores] = useState(0);
  const [loadingStores, setLoadingStores] = useState(false);
  const [currentPageStores, setCurrentPageStores] = useState(1);
  const [pageSizeStores, setPageSizeStores] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchField, setSearchField] = useState('name');
  const [statusFilter, setStatusFilter] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const {token} = useAuth();

  const fetchStores = async () => {
    if (!token) return;
    setLoadingStores(true);
    try {
      const params = {
        page: currentPageStores,
        size: pageSizeStores,
        [searchField]: searchQuery || undefined,
        status: statusFilter !== null ? statusFilter : undefined,
      };
      const response = await getStores(token, params);
      const itemsArray = response.data.items
      setStores(itemsArray.map((item) => ({
        id: item.id,
        name: item.name,
        email: item.email,
        store_name: item.store.name,
        store_phone1: item.store.phone1,
        store_phone2: item.store.phone2,
        address: item.store.address,
        region_name: item.store.region_name,
        status: item.store.status
      })));
     
      setTotalStores(response.data.pagination.total)
    } catch (error) {
      console.error('Failed to fetch stores:', error);
    } finally {
      setLoadingStores(false);
    }
  };

  useEffect(() => {
    fetchStores();
    console.log(stores)
  }, [token, currentPageStores, pageSizeStores ,searchField,searchQuery,statusFilter]);

  const handleSearch = (e) => {
    if (e.key === 'Enter') {
      setCurrentPageStores(1);
      fetchStores();
    }
  };

  const handleStatusMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleStatusMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPageStores(1);
    handleStatusMenuClose();
  };

  const handlePageChangeStores = (newPage) => {
    setCurrentPageStores(newPage);
  };

  const handlePageSizeChangeStores = (newSize) => {
    setPageSizeStores(newSize);
    setCurrentPageStores(1);
  };
  const contextValue = useMemo(() => ({
    stores,
    totalStores,
    loadingStores,
    currentPageStores,
    pageSizeStores,
    anchorEl,
    setAnchorEl,
    searchField,
    searchQuery,
    setSearchQuery,
    setSearchField,
    handlePageChangeStores,
    handlePageSizeChangeStores,
    handleSearch,
    handleStatusMenuOpen,
    handleStatusMenuClose,
    handleStatusFilter,
    fetchStores,useEffect
  }), [
    stores,
    totalStores,
    loadingStores,
    currentPageStores,
    pageSizeStores,
      anchorEl,
      statusFilter
  ]);

  return (
      <StoresContext.Provider value={contextValue}>
        {children}
      </StoresContext.Provider>
  );
}
