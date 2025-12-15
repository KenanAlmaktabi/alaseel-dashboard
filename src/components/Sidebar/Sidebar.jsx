import { List, ListItem, ListItemButton, ListItemIcon, ListItemText, Drawer, Icon, Collapse } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { People, KeyboardArrowLeft, ExpandMore, ExpandLess } from '@mui/icons-material';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import LocalMallRoundedIcon from '@mui/icons-material/LocalMallRounded';
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import LocationCityRoundedIcon from '@mui/icons-material/LocationCityRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import SlideshowIcon from '@mui/icons-material/Slideshow';
import AccountBoxOutlinedIcon from '@mui/icons-material/AccountBoxOutlined';
import ClassRoundedIcon from '@mui/icons-material/ClassRounded';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useState, useRef } from 'react';
import { Popover } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import './Sidebar.css'

const Sidebar = ({ drawerOpen }) => {
  const [usersAnchorEl, setUsersAnchorEl] = useState(null);
  const [rewardsAnchorEl, setRewardsAnchorEl] = useState(null);
  const location = useLocation();
  const [usersOpen, setUsersOpen] = useState(false);
  const [rewardsOpen, setRewardsOpen] = useState(false);

  const usersRef = useRef(null);
  const rewardsRef = useRef(null);
  const {hasRole} = useAuth();

  const handleUsersClick = (event) => {
    if (!drawerOpen) {
      setUsersAnchorEl(event.currentTarget);
    } else {
      setUsersOpen(!usersOpen);
    }
  };

  const handleRewardsClick = (event) => {
    if (!drawerOpen) {
      setRewardsAnchorEl(event.currentTarget);
    } else {
      setRewardsOpen(!rewardsOpen);
    }
  };

  const handleClosePopover = () => {
    setUsersAnchorEl(null);
    setRewardsAnchorEl(null);
  };

  const menuItems = [
    { text: 'لوحة التحكم', icon: <DashboardRoundedIcon fontSize="small" />, path: '/dashboard' },
    { text: 'الطلبات والموافقات', icon: <PlaylistAddCheckRoundedIcon fontSize="small" />, path: '/dashboard/orders' },
    { text: 'الفئات', icon: <ClassRoundedIcon fontSize="small" />, path: '/dashboard/categories' },
    { text: 'المنتجات', icon: <LocalMallRoundedIcon fontSize="small" />, path: '/dashboard/products' },
    hasRole('super admin') && {
      text: 'المستخدمين',
      icon: <People fontSize="small" />,
      path: '/dashboard/users',
      subItems: [
        { text: 'المتاجر', icon: <AccountBoxOutlinedIcon fontSize="small"  />, path: '/dashboard/users/stores' },
        { text: 'المدراء', icon: <AccountBoxOutlinedIcon fontSize="small" />, path: '/dashboard/users/admins' },
      ]
    },
    { text: 'التوزيع', icon: <LocalShippingRoundedIcon fontSize="small" />, path: '/dashboard/trucks' },
    { text: 'المناطق', icon: <LocationCityRoundedIcon fontSize="small" />, path: '/dashboard/regions' },
    { text: 'المجموعات', icon: <PublicRoundedIcon fontSize="small" />, path: '/dashboard/clusters' },
    { text: 'العروض', icon: <LocalOfferRoundedIcon fontSize="small" />, path: '/dashboard/offers' },
    {
      text: 'الكوبونات والنقاط',
      icon: <CardGiftcardRoundedIcon fontSize="small" />,
      path: '/dashboard/rewards&points',
      subItems: [
        { text: 'النقاط', icon: <CardGiftcardRoundedIcon fontSize="small" />, path: '/dashboard/rewards&points/points' },
        { text: 'الكوبونات', icon: <CardGiftcardRoundedIcon fontSize="small" />, path: '/dashboard/rewards&points/prizes' }
      ]
    },
    { text: 'الشرائح', icon: <SlideshowIcon fontSize="small" />, path: '/dashboard/sliders' },
    { text: 'الزيارات', icon: <AssignmentIcon fontSize="small" />, path: '/dashboard/visits' },
    { text: 'تقارير السائقين', icon: <AssignmentIndIcon fontSize="small" />, path: '/dashboard/driver-reports' },
  ].filter(Boolean);

  return (
    <>
      <Drawer
          variant="permanent"
          sx={{
            width: drawerOpen ? 250 : 65,
            flexShrink: 0,
            whiteSpace: 'nowrap',
            transition: theme => theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            '& .MuiDrawer-paper': {
              width: drawerOpen ? 250 : 65,
              overflowX: 'hidden',
              transition: theme => theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.leavingScreen,
              }),
              marginTop: '64px',
              height: 'calc(100vh - 64px)',
              boxSizing: 'border-box',
              direction: 'rtl',
              right: 0, 
              left: 'auto', 
            },
          }}
          open={drawerOpen}
      >
        <List component="nav" sx={{ paddingX: 1 , direction:'rtl' }}>
          {menuItems.map((item) => (
              <div key={item.text}>
                <ListItem
                    ref={item.text === "المستخدمين" ? usersRef : (item.text === "الكوبونات والنقاط" ? rewardsRef : null)}
                    component={item.subItems ? 'div' : Link}
                    to={item.subItems ? undefined : item.path}
                    disablePadding
                    selected={location.pathname === item.path}
                    onClick={item.subItems ?
                        (item.text === "المستخدمين" ? handleUsersClick : handleRewardsClick) : undefined}
                    sx={{
                      borderRadius: 20,
                      bgcolor: location.pathname === item.path ? 'primary.main' : 'transparent',
                      color: location.pathname === item.path ? 'white' : "rgba(136, 134, 134, 0.9)",
                      '&:hover': {
                        bgcolor: location.pathname === item.path ? 'primary.dark' : 'action.hover'
                      },
                      my: 0.5,
                      px: 1.5,
                    }}
                >
                  <ListItemButton
                      sx={{
                        borderRadius: 20,
                        justifyContent: drawerOpen ? 'space-between' : 'center',
                        px: drawerOpen ? 1.5 : '10px',
                        flexDirection: 'row-reverse', 
                      }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', direction: 'rtl',width:130 }}>
                      <ListItemIcon
                          sx={{
                            minWidth: 20,
                            color: 'inherit',
                            justifyContent: 'center',
                            marginLeft: 1, 
                          }}
                      >
                        {item.icon}
                      </ListItemIcon>
                      {drawerOpen && (
                        <ListItemText
                            primary={item.text}
                            primaryTypographyProps={{ fontSize: '0.76rem' }}
                            sx={{ opacity: drawerOpen ? 1 : 0, textAlign: 'right' }}
                        />
                      )}
                    </div>

                   
                    {drawerOpen && (
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {item.subItems && (item.text === "المستخدمين" ?
                                (usersOpen ? <ExpandLess /> : <ExpandMore />) :
                                (rewardsOpen ? <ExpandLess /> : <ExpandMore />)
                        )}
                        {!item.subItems && (
                            <Icon
                                component={KeyboardArrowLeft}
                                sx={{
                                  fontSize: "25px",
                                  visibility: location.pathname === item.path ? 'visible' : 'hidden',
                                  opacity: drawerOpen ? 1 : 0
                                }}
                            />
                        )}
                      </div>
                    )}
                  </ListItemButton>
                </ListItem>

                {drawerOpen && item.subItems && (
                    <Collapse in={item.text === "المستخدمين" ? usersOpen : rewardsOpen} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding>
                        {item.subItems.map((subItem) => (
                            <ListItem
                                component={Link}
                                to={subItem.path}
                                key={subItem.text}
                                sx={{
                                  borderRadius: 20,
                                  bgcolor: location.pathname === subItem.path ? 'primary.main' : 'transparent',
                                  color: location.pathname === subItem.path ? 'white' : "rgba(136, 134, 134, 0.9)",
                                  '&:hover': {
                                    bgcolor: location.pathname === subItem.path ? 'primary.dark' : 'action.hover'
                                  },
                                  pr: drawerOpen ? 4 : '10px',
                                  height: 40,
                                }}
                            >
                              <ListItemButton sx={{ 
                                borderRadius: 20, 
                                justifyContent: 'space-between',
                                flexDirection: 'row-reverse',
                               
                              }}>
    
                                <div style={{ display: 'flex', alignItems: 'center', direction: 'rtl' , width:130 }}>
                                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit', marginLeft: 1 }}>
                                    {subItem.icon}
                                  </ListItemIcon>
                                  {drawerOpen && (
                                    <ListItemText
                                        primary={subItem.text}
                                        primaryTypographyProps={{ fontSize: '0.7rem', textAlign: 'right' }}
                                    />
                                  )}
                                </div>

                               
                                {drawerOpen && (
                                  <Icon
                                      component={KeyboardArrowLeft}
                                      sx={{
                                        fontSize: "25px",
                                        visibility: location.pathname === subItem.path ? 'visible' : 'hidden'
                                      }}
                                  />
                                )}
                              </ListItemButton>
                            </ListItem>
                        ))}
                      </List>
                    </Collapse>
                )}
              </div>
          ))}
        </List>
      </Drawer>

    
      <Popover
          open={Boolean(usersAnchorEl)}
          anchorEl={usersAnchorEl}
          onClose={handleClosePopover}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          sx={{
            marginRight: '8px',
            '& .MuiPaper-root': {
              borderRadius: '12px',
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
              direction: 'rtl',
            }
          }}
      >
        <List sx={{ width: 200, py: 0 }}>
          {menuItems.find(item => item.text === "المستخدمين")?.subItems?.map((subItem) => (
              <ListItem
                  key={subItem.text}
                  component={Link}
                  to={subItem.path}
                  onClick={handleClosePopover}
                  sx={{
                    px: 2,
                    py: 1,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                    direction: 'rtl',
                  }}
              >
                <ListItemText primary={subItem.text} sx={{ textAlign: 'right' }} />
              </ListItem>
          ))}
        </List>
      </Popover>
      <Popover
          open={Boolean(rewardsAnchorEl)}
          anchorEl={rewardsAnchorEl}
          onClose={handleClosePopover}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          sx={{
            marginRight: '8px',
            '& .MuiPaper-root': {
              borderRadius: '12px',
              boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
              direction: 'rtl',
            }
          }}
      >
        <List sx={{ width: 200, py: 0 }}>
          {menuItems.find(item => item.text === "الكوبونات والنقاط")?.subItems?.map((subItem) => (
              <ListItem
                  key={subItem.text}
                  component={Link}
                  to={subItem.path}
                  onClick={handleClosePopover}
                  sx={{
                    px: 2,
                    py: 1,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                    direction: 'rtl',
                  }}
              >
                <ListItemText primary={subItem.text} sx={{ textAlign: 'right' }} />
              </ListItem>
          ))}
        </List>
      </Popover>
    </>
  );
};

export default Sidebar;