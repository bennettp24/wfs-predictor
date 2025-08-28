import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Tabs,
  Tab,
  Box,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  PsychologyOutlined,
  HistoryOutlined,
  AccountCircle,
  HelpOutlineOutlined,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleTabChange = (event, newValue) => {
    navigate(newValue);
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const getCurrentTab = () => {
    const path = location.pathname;
    if (path === '/' || path === '/predictor') return '/predictor';
    return path;
  };

  return (
    <AppBar position="static" sx={{ backgroundColor: '#232F3E' }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: 'white' }}>
          WFS Node Predictor
        </Typography>
        
        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
          <Tabs
            value={getCurrentTab()}
            onChange={handleTabChange}
            textColor="inherit"
            indicatorColor="primary"
            sx={{
              '& .MuiTab-root': {
                color: 'white',
                minWidth: 120,
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#FF9900',
              },
            }}
          >
            <Tab
              icon={<PsychologyOutlined />}
              label="Predictor"
              value="/predictor"
              iconPosition="start"
            />
            <Tab
              icon={<HelpOutlineOutlined />}
              label="How It Works"
              value="/how-it-works"
              iconPosition="start"
            />
            <Tab
              icon={<HistoryOutlined />}
              label="History"
              value="/history"
              iconPosition="start"
            />
          </Tabs>
        </Box>

        <IconButton
          size="large"
          aria-label="account of current user"
          aria-controls="menu-appbar"
          aria-haspopup="true"
          onClick={handleMenu}
          color="inherit"
        >
          <AccountCircle />
        </IconButton>
        <Menu
          id="menu-appbar"
          anchorEl={anchorEl}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          keepMounted
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          <MenuItem onClick={handleClose}>Profile</MenuItem>
          <MenuItem onClick={handleClose}>Settings</MenuItem>
          <MenuItem onClick={handleClose}>Logout</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;
