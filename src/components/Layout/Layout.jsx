import { useState, useEffect } from 'react';
import CustomAppBar from './CustomAppBar';
import Sidebar from '../Sidebar/Sidebar';
import { Box, useTheme } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { getProfile } from '../../api/profileService';
import { useSnackbar } from '../../hooks/useSnackbar';

export const fetchProfile = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await getProfile(token);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const Layout = () => {
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [profile, setProfile] = useState(null);
  const { showSnackbar } = useSnackbar();

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profileData = await fetchProfile();
        setProfile(profileData);
      } catch (error) {
        showSnackbar('فشل تحميل الملف الشخصي', 'error');
      }
    };
    loadProfile();
  }, []);

  return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', direction: 'rtl' }}>
        <CustomAppBar
            drawerOpen={drawerOpen}
            toggleDrawer={toggleDrawer}
            profile={profile}
            fetchProfile={async () => {
              try {
                const profileData = await fetchProfile();
                setProfile(profileData);
              } catch (error) {
                showSnackbar('فشل تحديث الملف الشخصي', 'error');
              }
            }}
        />
        <Box sx={{ display: 'flex', flex: 1, position: 'relative' ,direction: 'rtl'}}>
          <Sidebar drawerOpen={drawerOpen} />
          <Box component="main" sx={{
            flexGrow: 1,
            background: "rgba(225,220,220,0.94)",
            overflow: 'auto',
            height: 'calc(100vh - 64px)',
            transition: theme.transitions.create('margin', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
           
            width: drawerOpen ? 'calc(100% - 250px)' : 'calc(100% - 65px)',
          }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
  );
};

export default Layout ;