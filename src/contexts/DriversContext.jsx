import React, {createContext, useEffect, useMemo, useState} from 'react';
import {useAuth} from "./AuthContext";
import {getStores, getUsers} from "../api/usersService";

export const DriversContext = createContext();

export const DriversProvider = ({ children }) => {
    const [drivers, setDrivers] = useState([]);
    const [totalDrivers, setTotalDrivers] = useState(0);
    const [loadingDrivers, setLoadingDrivers] = useState(false);
    const [currentPageDrivers, setCurrentPageDrivers] = useState(1);
    const [pageSizeDrivers, setPageSizDriverss] = useState(5);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchField, setSearchField] = useState('name');
    const [statusFilter, setStatusFilter] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const {token} = useAuth();

    const fetchStores = async () => {
        if (!token) return;
        setLoadingDrivers(true);
        try {
            const params = {
                page: currentPageDrivers,
                size: pageSizeDrivers,
                role_id : 4,
                // [searchField]: searchQuery || undefined,
                // status: statusFilter !== null ? statusFilter : undefined,
            };
            const response = await getUsers(token, params);
            // const itemsArray = response.data.items
            setDrivers(response.data.items);
            setTotalDrivers(response.data.pagination.total)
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
