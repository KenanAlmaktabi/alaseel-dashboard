import React, {createContext, useState, useEffect, useMemo} from 'react';
import {getCategories} from "../api/categoryApi";
import {useAuth} from "./AuthContext";

export const CategoryContext = createContext();

export const CategoryProvider = ({ children}) => {
    const [categories, setCategories] = useState([]);
    const [totalCategories, setTotalCategories] = useState(0);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [currentPageCategories, setCurrentPageCategories] = useState(1);
    const [pageSizeCategories, setPageSizeCategories] = useState(5);
    const {token} = useAuth();

    const fetchCategories = async () => {
        if (!token) return;
        setLoadingCategories(true);
        try {
            const params = {
                page: currentPageCategories,
                size: pageSizeCategories,
            };
            const response = await getCategories(token , params);
            setCategories(response.data.items);
            setTotalCategories(response.data.pagination.total)
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, [token,currentPageCategories,pageSizeCategories]);

    const handlePageChangeCategories = (newPage) => {
        setCurrentPageCategories(newPage);
    };

    const handlePageSizeChangeCategories  = (newSize) => {
        setPageSizeCategories(newSize);
        setCurrentPageCategories(1);
    };
    const contextValue = useMemo(() => ({
        categories,
        totalCategories,
        loadingCategories,
        currentPageCategories,
        pageSizeCategories,
        handlePageChangeCategories,
        handlePageSizeChangeCategories,
        fetchCategories
    }), [
        categories,
        totalCategories,
        loadingCategories,
        currentPageCategories,
        pageSizeCategories
    ]);

    return (
        <CategoryContext.Provider value={contextValue}>
            {children}
        </CategoryContext.Provider>
    );

};