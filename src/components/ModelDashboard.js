import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Button,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import {
  RefreshOutlined,
  ModelTrainingOutlined,
  AssessmentOutlined,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const ModelDashboard = () => {
  const [modelInfo, setModelInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchModelInfo();
  }, []);

  const fetchModelInfo = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get('/api/model-info');
      setModelInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch model information');
    } finally {
      setLoading(false);
    }
  };

  const handleRetrain = async () => {
    setTraining(true);
    setError('');
    
    try {
      const response = await axios.post('/api/retrain');
      setModelInfo(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to retrain model');
    } finally {
      setTraining(false);
    }
  };

  if (loading && !modelInfo) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ color: '#232F3E' }}>
          Model Dashboard
        </Typography>
        <Box>
          <Button
            variant="outlined"
            onClick={fetchModelInfo}
            disabled={loading}
            startIcon={<RefreshOutlined />}
            sx={{ mr: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            onClick={handleRetrain}
            disabled={training}
            startIcon={training ? <CircularProgress size={20} /> : <ModelTrainingOutlined />}
          >
            {training ? 'Retraining...' : 'Retrain Model'}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {modelInfo && (
        <Grid container spacing={3}>
          {/* Model Status */}
          <Grid item xs={12} md={4}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AssessmentOutlined sx={{ mr: 1, color: '#FF9900' }} />
                  <Typography variant="h6">Model Status</Typography>
                </Box>
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Last Trained
                  </Typography>
                  <Typography variant="body1">
                    {new Date(modelInfo.last_trained).toLocaleString()}
                  </Typography>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Model Accuracy
                  </Typography>
                  <Chip
                    label={`${(modelInfo.accuracy * 100).toFixed(1)}%`}
                    color={modelInfo.accuracy > 0.8 ? 'success' : modelInfo.accuracy > 0.6 ? 'warning' : 'error'}
                    size="large"
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="textSecondary">
                    Training Data Size
                  </Typography>
                  <Typography variant="body1">
                    {modelInfo.training_size} sites
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="textSecondary">
                    WFS Nodes
                  </Typography>
                  <Typography variant="body1">
                    {modelInfo.wfs_nodes?.join(', ')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Feature Importance Chart */}
          <Grid item xs={12} md={8}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Feature Importance
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={modelInfo.feature_importance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="feature" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="importance" fill="#FF9900" />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* WFS Node Centroids */}
          <Grid item xs={12}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  WFS Node Centroids
                </Typography>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>WFS Node</strong></TableCell>
                        <TableCell><strong>Latitude</strong></TableCell>
                        <TableCell><strong>Longitude</strong></TableCell>
                        <TableCell><strong>Site Count</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {modelInfo.centroids?.map((centroid) => (
                        <TableRow key={centroid.node}>
                          <TableCell>
                            <Chip label={centroid.node} color="primary" variant="outlined" />
                          </TableCell>
                          <TableCell>{centroid.latitude.toFixed(4)}</TableCell>
                          <TableCell>{centroid.longitude.toFixed(4)}</TableCell>
                          <TableCell>{centroid.site_count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Model Performance Metrics */}
          {modelInfo.classification_report && (
            <Grid item xs={12}>
              <Card elevation={2}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Classification Report
                  </Typography>
                  <Box sx={{ fontFamily: 'monospace', fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>
                    {modelInfo.classification_report}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default ModelDashboard;
