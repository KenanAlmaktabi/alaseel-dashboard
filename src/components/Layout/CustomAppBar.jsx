import React, { useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    IconButton,
    Avatar,
    Popover,
    Divider,
    Stack,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    useTheme
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import LogoutIcon from '@mui/icons-material/Logout';
import { useSnackbar } from '../../hooks/useSnackbar';
import { styled } from '@mui/material/styles';
import {useAuth} from "../../contexts/AuthContext";
import {setUserData} from "../../api/auth";
import {updatePassword, updateProfile} from "../../api/profileService";
import ModalFormComponent from "../Model/ModalFormComponent";
import {fetchProfile} from "./Layout";
import {LoadingComponent} from "../Loading/LoadingComponent";

const StyledListItem = styled(ListItem)(({ theme }) => ({
    borderRadius: theme.shape.borderRadius,
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
        backgroundColor: theme.palette.primary.light,
        transform: 'translateX(-4px)',
        '& .MuiListItemIcon-root': {
            color: theme.palette.primary.dark,
        },
    },
    '&.Mui-selected': {
        backgroundColor: theme.palette.primary.main,
    },
}));

const CustomAppBar = ({ drawerOpen, toggleDrawer, profile }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const [showProfileModal, setShowProfileModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const { showSnackbar } = useSnackbar();
    const { setUser,  logout } = useAuth();
    const theme = useTheme();

    const handleMenu = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem('token');
            await logout(token);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('user_id');
            window.location.href = '/';
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    const handleUpdateProfile = () => {
        handleClose();
        setShowProfileModal(true);
    };

    const handleUpdatePassword = () => {
        handleClose();
        setShowPasswordModal(true);
    };

    const handleProfileSubmit = async (formData) => {
        setIsUpdatingProfile(true)
        try {
            const token = localStorage.getItem('token');
            const response = await updateProfile(token, formData);

            if (response.status === 1) {
                showSnackbar('تم تحديث الملف الشخصي بنجاح', 'success');
                setShowProfileModal(false);

                setUserData(response.data);
                setUser(response.data);
                await  fetchProfile()
            } else {
                showSnackbar(response.message || 'فشل في تحديث الملف الشخصي', 'error');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            showSnackbar(error.message || 'فشل في تحديث الملف الشخصي', 'error');
        }finally {
            setIsUpdatingProfile(false)
        }
    };

    const handlePasswordSubmit = async (formData) => {
        setIsUpdatingPassword(true)
        try {
            const token = localStorage.getItem('token');
            const response = await updatePassword(token, formData);

            if (response.status === 1) {
                showSnackbar('تم تحديث كلمة المرور بنجاح', 'success');
                setShowPasswordModal(false);
            } else {
                showSnackbar(response.message || 'فشل في تحديث كلمة المرور', 'error');
            }
        } catch (error) {
            console.error('Error updating password:', error);
            showSnackbar(error.message || 'فشل في تحديث كلمة المرور', 'error');
        }finally {
            setIsUpdatingPassword(false)
        }
    };


    const open = Boolean(anchorEl);
    const id = open ? 'profile-popover' : undefined;

    const profileFormConfig = {
        fields: [
            {
                name: 'name',
                label: 'الاسم',
                type: 'text',
                required: true,
                errorMessage: "الاسم مطلوب"
            },
            {
                name: 'email',
                label: 'البريد الإلكتروني',
                type: 'email',
                required: true,
                errorMessage: "البريد الإلكتروني مطلوب",
                validation: (value) => /^\S+@\S+\.\S+$/.test(value),
                validationMessage: "يرجى إدخال بريد إلكتروني صحيح (example@domain.com)"
            },
            {
                name: 'phone',
                label: 'الهاتف',
                type: 'tel',
                required: true,
                errorMessage: "رقم الهاتف مطلوب",
                validation: (value) => /^09\d{8}$/.test(value),
                validationMessage: "يرجى إدخال رقم هاتف صحيح يبدأ بـ 09 ويتكون من 10 أرقام"
            }
        ],
        submitText: 'تحديث الملف الشخصي'
    };

    const passwordFormConfig = {
        fields: [
            {
                name: 'old_password',
                label: 'كلمة المرور الحالية',
                type: 'password',
                required: true,
                errorMessage: "كلمة المرور الحالية مطلوبة",
                validation: (value) => value.length >= 8,
                validationMessage: 'يجب أن تكون كلمة المرور 8 أحرف على الأقل'
            },
            {
                name: 'password',
                label: 'كلمة المرور الجديدة',
                type: 'password',
                required: true,
                errorMessage: "كلمة المرور الجديدة مطلوبة",
                validation: (value) => value.length >= 8,
                validationMessage: 'يجب أن تكون كلمة المرور 8 أحرف على الأقل'
            },
            {
                name: 'password_confirmation',
                label: 'تأكيد كلمة المرور الجديدة',
                type: 'password',
                required: true,
                errorMessage: "تأكيد كلمة المرور مطلوب",
                validation: (value, allValues) => value === allValues.password,
                validationMessage: 'كلمات المرور غير متطابقة'
            }
        ],
        submitText: 'تحديث كلمة المرور'
    };

    return (
        <>
            <AppBar
                position="static"
                elevation={0}
                sx={{
                    bgcolor: "background.paper",
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(8px)',
                    background: 'rgba(255, 255, 255, 0.8)',
                    direction: 'rtl',
                }}
            >
                <Toolbar>
                    <IconButton
                        color="default"
                        aria-label="open drawer"
                        onClick={toggleDrawer}
                        edge="start"
                        sx={{
                            ml: 2,
                            color: 'text.primary',
                            transform: drawerOpen ? 'rotate(0deg)' : 'rotate(180deg)',
                            transition: 'transform 0.3s ease',
                        }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Typography
                        variant="h6"
                        component="div"
                        sx={{
                            fontSize: 20,
                            fontWeight: "600",
                            color: "text.primary",
                            minWidth: 'fit-content',
                            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        أصيل
                    </Typography>

                    <Box sx={{ flexGrow: 1 }} />

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            padding: '4px 12px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                backgroundColor: 'action.hover',
                                transform: 'translateY(-1px)',
                            },
                            flexDirection: 'row-reverse',
                        }}
                        onClick={handleMenu}
                    >
                        <Avatar
                            alt="المشرف"
                            src={profile?.image}
                            sx={{
                                width: 36,
                                height: 36,
                                border: `2px solid ${theme.palette.primary.light}`,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'scale(1.1)',
                                    boxShadow: `0 0 0 3px ${theme.palette.primary.light}`,
                                }
                            }}
                        >
                            {!profile?.image && (profile?.name?.charAt(0).toUpperCase())}
                        </Avatar>

                        <Typography variant="subtitle1" sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'text.primary',
                            transition: 'all 0.2s ease',
                        }}>
                            {profile?.name || 'اسم المشرف'}
                        </Typography>

                        <IconButton
                            size="small"
                            sx={{
                                padding: '4px',
                                color: 'text.secondary',
                                transition: 'transform 0.2s ease',
                                '&:hover': {
                                    backgroundColor: 'transparent',
                                    transform: 'rotate(180deg)',
                                }
                            }}
                        >
                            <ArrowDropDownIcon fontSize="small" />
                        </IconButton>
                    </Box>

                    <Popover
                        id={id}
                        open={open}
                        anchorEl={anchorEl}
                        onClose={handleClose}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'left',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'left',
                        }}
                        sx={{
                            mt: 1,
                            '& .MuiPaper-root': {
                                width: 320,
                                p: 2,
                                borderRadius: 3,
                                boxShadow: theme.shadows[6],
                                background: theme.palette.background.paper,
                                border: `1px solid ${theme.palette.divider}`,
                                overflow: 'hidden',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: 4,
                                    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                },
                                direction: 'rtl',
                            }
                        }}
                    >
                        {profile && (
                            <>
                                <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                                    <Avatar
                                        src={profile.image}
                                        sx={{
                                            width: 60,
                                            height: 60,
                                            border: `3px solid ${theme.palette.primary.light}`,
                                            boxShadow: theme.shadows[2],
                                        }}
                                    >
                                        {!profile.image && (
                                            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                                                {profile.name.charAt(0).toUpperCase()}
                                            </Typography>
                                        )}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.5 }}>
                                            {profile.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            {profile.email}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            {profile.phone}
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Divider sx={{
                                    my: 2,
                                    borderColor: 'divider',
                                    '&::before, &::after': {
                                        borderColor: theme.palette.primary.light,
                                    }
                                }} />

                                <List disablePadding sx={{
                                    '& .MuiListItem-root': {
                                        px: 1.5,
                                        py: 1,
                                    }
                                }}>
                                    <StyledListItem
                                        button
                                        onClick={handleUpdateProfile}
                                        sx={{
                                            '&:hover': {
                                                backgroundColor: `${theme.palette.primary.light}20`,
                                            }
                                        }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <PersonIcon sx={{ color: theme.palette.primary.main }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="تحديث الملف الشخصي"
                                            primaryTypographyProps={{
                                                fontWeight: 500,
                                                color: 'text.primary'
                                            }}
                                        />
                                    </StyledListItem>

                                    <StyledListItem
                                        button
                                        onClick={handleUpdatePassword}
                                        sx={{
                                            '&:hover': {
                                                backgroundColor: `${theme.palette.info.light}20`,
                                            }
                                        }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <LockIcon sx={{ color: theme.palette.info.main }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="تحديث كلمة المرور"
                                            primaryTypographyProps={{
                                                fontWeight: 500,
                                                color: 'text.primary'
                                            }}
                                        />
                                    </StyledListItem>

                                    <StyledListItem
                                        button
                                        onClick={handleLogout}
                                        sx={{
                                            '&:hover': {
                                                backgroundColor: `${theme.palette.error.light}20`,
                                            }
                                        }}
                                    >
                                        <ListItemIcon sx={{ minWidth: 36 }}>
                                            <LogoutIcon sx={{ color: theme.palette.error.main }} />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary="تسجيل الخروج"
                                            primaryTypographyProps={{
                                                fontWeight: 500,
                                                color: theme.palette.error.main
                                            }}
                                        />
                                    </StyledListItem>
                                </List>
                            </>
                        )}
                    </Popover>
                </Toolbar>
            </AppBar>

            {showProfileModal && (
                <ModalFormComponent
                    onClose={() => setShowProfileModal(false)}
                    onSubmit={handleProfileSubmit}
                    formConfig={profileFormConfig}
                    initialData={profile}
                    title="تحديث الملف الشخصي"
                />
            )}
            {showPasswordModal && (
                <ModalFormComponent
                    onClose={() => setShowPasswordModal(false)}
                    onSubmit={handlePasswordSubmit}
                    formConfig={passwordFormConfig}
                    title="تحديث كلمة المرور"
                />
            )}
            {(isUpdatingProfile || isUpdatingPassword) && (
                <LoadingComponent />
            )}
        </>
    );
};

export default CustomAppBar;