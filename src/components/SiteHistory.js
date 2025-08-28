import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
} from '@mui/material';
import {
  ConstructionOutlined,
  HistoryOutlined,
} from '@mui/icons-material';

const SiteHistory = () => {
  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <HistoryOutlined sx={{ mr: 2, color: '#232F3E', fontSize: 32 }} />
        <Typography variant="h4" sx={{ color: '#232F3E' }}>
          Prediction History
        </Typography>
      </Box>

      <Card elevation={2} sx={{ textAlign: 'center', py: 8 }}>
        <CardContent>
          <ConstructionOutlined sx={{ fontSize: 80, color: '#FF9900', mb: 3 }} />
          
          <Typography variant="h5" sx={{ mb: 2, color: '#232F3E' }}>
            Work in Progress
          </Typography>
          
          <Typography variant="body1" sx={{ mb: 3, color: '#666', maxWidth: 600, mx: 'auto' }}>
            The Prediction History feature is currently under development. This section will allow you to:
          </Typography>

          <Box sx={{ textAlign: 'left', maxWidth: 500, mx: 'auto', mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, color: '#555' }}>
              • View all your previous WFS node predictions
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#555' }}>
              • Filter and search through prediction history
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#555' }}>
              • Export prediction data to CSV
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: '#555' }}>
              • Analyze prediction accuracy and trends
            </Typography>
            <Typography variant="body2" sx={{ color: '#555' }}>
              • Compare predictions across different time periods
            </Typography>
          </Box>

          <Alert severity="info" sx={{ maxWidth: 600, mx: 'auto' }}>
            <Typography variant="body2">
              <strong>Coming Soon!</strong> This feature will be available in a future update. 
              In the meantime, you can continue using the Predictor tab to make WFS node predictions.
            </Typography>
          </Alert>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SiteHistory;
