import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
} from '@mui/material';
import {
  LocationOnOutlined,
  PsychologyOutlined,
  MapOutlined,
  DatasetOutlined,
  TrendingUpOutlined,
  CheckCircleOutlined,
  InfoOutlined,
  LightbulbOutlined,
  GpsFixedOutlined,
  SpeedOutlined,
} from '@mui/icons-material';

const HowItWorks = () => {
  const steps = [
    {
      label: 'Enter an Address',
      description: 'You provide a street address, city, state, and zip code for a location where you want to predict the best WFS node.',
      icon: <LocationOnOutlined />,
      details: [
        'Type in any US address (like "123 Main St, New York, NY 10001")',
        'The system accepts copy-and-paste friendly addresses',
        'You can also enter coordinates directly if you prefer'
      ]
    },
    {
      label: 'Address Gets Converted to Coordinates',
      description: 'The system automatically converts your address into precise latitude and longitude coordinates.',
      icon: <MapOutlined />,
      details: [
        'Uses geocoding services to find exact location',
        'Provides coordinates with 6 decimal places for accuracy',
        'Shows the location on an interactive map'
      ]
    },
    {
      label: 'Machine Learning Analysis',
      description: 'Our AI model analyzes the location using historical data from thousands of existing WFS sites.',
      icon: <PsychologyOutlined />,
      details: [
        'Compares your location to existing WFS node locations',
        'Calculates distances to all current WFS nodes',
        'Considers geographic patterns and regional factors'
      ]
    },
    {
      label: 'Get Your Prediction',
      description: 'The system provides the most likely WFS node assignment with confidence levels.',
      icon: <GpsFixedOutlined />,
      details: [
        'Shows the recommended WFS node (like "BNA", "NYC", etc.)',
        'Provides confidence percentage (how sure the system is)',
        'Lists top 5 most likely nodes with their probabilities'
      ]
    }
  ];

  const keyFeatures = [
    {
      title: 'Real Training Data',
      description: 'Uses actual historical data from existing WFS sites to make predictions',
      icon: <DatasetOutlined />
    },
    {
      title: 'High Accuracy',
      description: 'Machine learning model trained on thousands of real site assignments',
      icon: <TrendingUpOutlined />
    },
    {
      title: 'Instant Results',
      description: 'Get predictions in seconds with interactive maps and detailed breakdowns',
      icon: <SpeedOutlined />
    },
    {
      title: 'Easy to Use',
      description: 'Simple address input with copy-paste support and coordinate copying',
      icon: <CheckCircleOutlined />
    }
  ];

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, color: '#232F3E', textAlign: 'center' }}>
        How the WFS Node Predictor Works
      </Typography>
      
      <Typography variant="h6" sx={{ mb: 3, color: '#666', textAlign: 'center' }}>
        Understanding the logic behind WFS node predictions
      </Typography>

      {/* What is this tool section */}
      <Card elevation={2} sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <InfoOutlined sx={{ mr: 1, color: '#FF9900' }} />
            <Typography variant="h5" sx={{ color: '#232F3E' }}>
              What is the WFS Node Predictor?
            </Typography>
          </Box>
          <Typography variant="body1" sx={{ mb: 2, lineHeight: 1.6 }}>
            The WFS Node Predictor is an intelligent tool that helps determine which Workforce Staffing (WFS) node 
            a new location should be assigned to. Think of it like a smart recommendation system that looks at where 
            you want to place a new site and suggests which existing WFS hub would be the best fit to manage it.
          </Typography>
          <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
            Instead of manually guessing or using simple distance calculations, this tool uses artificial intelligence 
            to analyze patterns from thousands of existing sites and make data-driven recommendations.
          </Typography>
        </CardContent>
      </Card>

      {/* How it works steps */}
      <Card elevation={2} sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
            <LightbulbOutlined sx={{ mr: 1, color: '#FF9900' }} />
            <Typography variant="h5" sx={{ color: '#232F3E' }}>
              Step-by-Step Process
            </Typography>
          </Box>
          
          <Stepper orientation="vertical">
            {steps.map((step, index) => (
              <Step key={index} active={true}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: '#FF9900',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}
                    >
                      {step.icon}
                    </Box>
                  )}
                >
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {step.label}
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Typography variant="body1" sx={{ mb: 2, color: '#666' }}>
                    {step.description}
                  </Typography>
                  <List dense>
                    {step.details.map((detail, detailIndex) => (
                      <ListItem key={detailIndex} sx={{ py: 0.5 }}>
                        <ListItemIcon sx={{ minWidth: 30 }}>
                          <CheckCircleOutlined sx={{ fontSize: 16, color: '#4CAF50' }} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={detail}
                          primaryTypographyProps={{ variant: 'body2' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </CardContent>
      </Card>

      {/* Key Features */}
      <Card elevation={2} sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom sx={{ color: '#232F3E', mb: 3 }}>
            Key Features & Benefits
          </Typography>
          
          <Grid container spacing={3}>
            {keyFeatures.map((feature, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Paper sx={{ p: 2, height: '100%', backgroundColor: '#F8F9FA' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: '#FF9900',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        mr: 2
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {feature.title}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    {feature.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Understanding the Results */}
      <Card elevation={2} sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom sx={{ color: '#232F3E', mb: 3 }}>
            Understanding Your Results
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 2, color: '#FF9900' }}>
                Recommended WFS Node
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                This is the system's top recommendation, shown as a code like:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <Chip label="BNA" color="primary" size="large" />
                <Chip label="NYC" color="primary" size="large" />
                <Chip label="LAX - North" color="primary" size="large" />
              </Box>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Each code represents a specific WFS node location (like BNA = Nashville, NYC = New York City)
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 2, color: '#FF9900' }}>
                Confidence Level
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Shows how confident the system is in its recommendation:
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText 
                    primary="90%+ = Very confident (strong match)"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="70-89% = Confident (good match)"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="50-69% = Moderate confidence"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
          
          <Divider sx={{ my: 3 }} />
          
          <Typography variant="h6" sx={{ mb: 2, color: '#FF9900' }}>
            Top 5 Probabilities
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            This shows the likelihood for each of the top 5 most probable WFS nodes. It helps you see:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemIcon>
                <CheckCircleOutlined sx={{ fontSize: 16, color: '#4CAF50' }} />
              </ListItemIcon>
              <ListItemText 
                primary="If there's a clear winner or if it's a close call between multiple nodes"
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <CheckCircleOutlined sx={{ fontSize: 16, color: '#4CAF50' }} />
              </ListItemIcon>
              <ListItemText 
                primary="Alternative options if the top choice isn't suitable"
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
            <ListItem>
              <ListItemIcon>
                <CheckCircleOutlined sx={{ fontSize: 16, color: '#4CAF50' }} />
              </ListItemIcon>
              <ListItemText 
                primary="How the system weighs different geographic and operational factors"
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      {/* Tips for best results */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h5" gutterBottom sx={{ color: '#232F3E', mb: 3 }}>
            Tips for Best Results
          </Typography>
          
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 1, color: '#4CAF50' }}>
                ✅ Do This
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText 
                    primary="Use complete, accurate addresses"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Include street number, city, state, and zip code"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Double-check the map location matches your intended site"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Consider the confidence level when making decisions"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              </List>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="h6" sx={{ mb: 1, color: '#f44336' }}>
                ❌ Avoid This
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText 
                    primary="Don't use incomplete addresses (missing zip codes)"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Don't ignore low confidence scores"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Don't assume the first result is always perfect"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Don't forget to verify the map shows the right location"
                    primaryTypographyProps={{ variant: 'body2' }}
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default HowItWorks;
