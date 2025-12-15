import React, { useEffect } from 'react';
import ReusableTable from '../components/Table/ReusableTable';
import Pagination from '../components/Pagination/PaginationComponent';
import {useStores} from "../hooks/useStores";
import StatusChip from "../components/Chip/StatusChip";
import {
    Box, CircularProgress,
    FormControl,
    IconButton,
    InputAdornment,
    InputLabel, Menu,
    MenuItem,
    Select,
    TextField,
    Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ViewMoreButton from "../components/Buttons/ViewMoreButton";
import {useNavigate} from "react-router-dom";

const StoresPage = () => {

    const {
        stores,
        totalStores,
        loadingStores,
        currentPageStores,
        pageSizeStores,
        searchField,
        searchQuery,
        anchorEl,
        setSearchQuery,
        setSearchField,
        handlePageChangeStores,
        handlePageSizeChangeStores,
        handleStatusMenuOpen,
        handleStatusMenuClose,
        handleStatusFilter,
        handleSearch,
    } = useStores()

    const navigate = useNavigate();

    const handleStoreClick = async (store) => {
        console.log("sss",store)
        navigate(`${store.id}`);
    };

    const storeColumns = [
        { field: 'store_name', headerName: 'المتجر', cellStyle: { fontWeight: '600' } },
        { field: 'store_phone1', headerName: 'الهاتف', cellStyle: { color: 'primary.main', fontWeight: '600' } },
        { field: 'region_name', headerName: 'المنطقة' },
        { field: 'name', headerName: 'اسم المستخدم' },
        { field: 'email', headerName: 'البريد الإلكتروني' },
        { field: 'status', headerName: 'الحالة'  ,renderCell:(row)=>{
                return <StatusChip status={row.status} />
        } },
        {field: 'viewMore' , headerName: 'التفاصيل',
            renderCell: (row) => (
                <ViewMoreButton title={"التفاصيل"} row={row} handleFun={handleStoreClick}/>
            )
        },
    ];



    return (
        <div style={{ padding: "20px" }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" gutterBottom>
                    إدارة المتاجر
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <FormControl sx={{ minWidth: 120, mr: 1 }} size="small">
                            <InputLabel>البحث ب</InputLabel>
                            <Select
                                value={searchField}
                                onChange={(e) => setSearchField(e.target.value)}
                                label="البحث ب"
                            >
                                <MenuItem value="name">اسم المستخدم</MenuItem>
                                <MenuItem value="email">البريد الالكتروني للمستخدم</MenuItem>
                                <MenuItem value="stores_region_id">معرف المنطقة</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            variant="outlined"
                            size="small"
                            placeholder={`البحث عن ${getArabicFieldName(searchField)}...`}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                            sx={{ width: 300 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    <IconButton onClick={handleStatusMenuOpen}>
                        <MoreVertIcon />
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleStatusMenuClose}
                    >
                        <MenuItem onClick={() => handleStatusFilter(null)}>جميع الحالات</MenuItem>
                        <MenuItem onClick={() => handleStatusFilter(1)}>نشط</MenuItem>
                        <MenuItem onClick={() => handleStatusFilter(0)}>غير نشط</MenuItem>
                    </Menu>
                </Box>
            </Box>

            {loadingStores ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                stores.length === 0 ? (
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        border: '1px dashed #ccc',
                        borderRadius: '4px'
                    }}>
                        <Typography variant="h6" color="textSecondary">
                            No Stores found!
                        </Typography>
                    </Box>
                ) :  (
                    <>
            <ReusableTable
                title="المتاجر"
                data={stores}
                columns={storeColumns}
            />

            <Pagination
                count={totalStores}
                page={currentPageStores}
                onPageChange={handlePageChangeStores}
                pageSize={pageSizeStores}
                onPageSizeChange={handlePageSizeChangeStores}
            />
                    </> )
            )}

        </div>
    );
};

const getArabicFieldName = (field) => {
    const fieldTranslations = {
      'name': 'اسم المستخدم',
      'email': 'البريد الإلكتروني',
      'stores_region_id': 'رقم المنطقة',
    };
    
    return fieldTranslations[field] || field;
  };

export default StoresPage;