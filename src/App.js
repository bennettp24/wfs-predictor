import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import Navigation from './components/Navigation';
import PredictorTab from './components/PredictorTab';
import HowItWorks from './components/HowItWorks';
import SiteHistory from './components/SiteHistory';
import './App.css';

// Amazon/Harmony theme colors
const theme = createTheme({
  palette: {
    primary: {
      main: '#FF9900', // Amazon orange
      dark: '#E47911',
    },
    secondary: {
      main: '#232F3E', // Amazon dark blue
    },
    background: {
      default: '#F7F8FA',
    },
  },
  typography: {
    fontFamily: '"Amazon Ember", "Helvetica Neue", Helvetica, Arial, sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navigation />
          <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
            <Routes>
              <Route path="/" element={<PredictorTab />} />
              <Route path="/predictor" element={<PredictorTab />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/history" element={<SiteHistory />} />
            </Routes>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
