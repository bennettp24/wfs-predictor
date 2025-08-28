import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  Paper,
  Autocomplete,
  Collapse,
} from '@mui/material';
import {
  LocationOnOutlined,
  PsychologyOutlined,
  CheckCircleOutlined,
  SearchOutlined,
  ClearOutlined,
  MapOutlined,
  ExpandMoreOutlined,
  ExpandLessOutlined,
  ContentCopyOutlined,
  InfoOutlined,
  LightbulbOutlined,
} from '@mui/icons-material';
import axios from 'axios';

const PredictorTab = () => {
  // Single-line address state
  const [singleAddress, setSingleAddress] = useState('');
  const [singleAddressLoading, setSingleAddressLoading] = useState(false);
  const [addressSuggestionsLoading, setAddressSuggestionsLoading] = useState(false);
  const [addressSuggestionsOptions, setAddressSuggestionsOptions] = useState([]);
  
  // Detailed address form state
  const [addressData, setAddressData] = useState({
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [coordinates, setCoordinates] = useState({
    latitude: '',
    longitude: '',
  });
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [showDetailedForm, setShowDetailedForm] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);

  // US State abbreviations for validation
  const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
    'DC'  // District of Columbia
  ];

  // Validation functions
  const validateAddress = (address) => {
    if (!address.trim()) return 'Street address is required';
    if (address.length < 3) return 'Address too short';
    if (!/\d/.test(address)) return 'Address should contain a house number';
    return null;
  };

  const validateCity = (city) => {
    if (!city.trim()) return 'City is required';
    if (city.length < 2) return 'City name too short';
    if (!/^[a-zA-Z\s\-'\.]+$/.test(city)) return 'City should only contain letters, spaces, hyphens, apostrophes, and periods';
    return null;
  };

  const validateState = (state) => {
    if (!state.trim()) return 'State is required';
    const stateUpper = state.toUpperCase().trim();
    if (stateUpper.length !== 2) return 'State must be 2-letter abbreviation (e.g., CA, NY, TX)';
    if (!US_STATES.includes(stateUpper)) return 'Invalid state abbreviation';
    return null;
  };

  const validateZipCode = (zipCode) => {
    if (!zipCode.trim()) return 'Zip code is required';
    
    const cleanZip = zipCode.trim();
    
    // US zip code patterns: 12345 or 12345-6789
    if (!/^\d{5}(-\d{4})?$/.test(cleanZip)) {
      return 'Zip code must be 5 digits (12345) or 9 digits (12345-6789)';
    }
    
    // Check for obviously invalid zip codes
    const zipNumber = cleanZip.split('-')[0]; // Get first 5 digits
    
    // Invalid patterns
    if (zipNumber === '00000') return 'Invalid zip code: 00000 is not a real zip code';
    if (zipNumber === '99999') return 'Invalid zip code: 99999 is not a real zip code';
    if (/^(.)\1{4}$/.test(zipNumber)) return 'Invalid zip code: repeated digits are not valid';
    
    // Basic US zip code range validation (00501 to 99950)
    const zipNum = parseInt(zipNumber);
    if (zipNum < 501 || zipNum > 99950) {
      return 'Invalid zip code: must be a valid US zip code (00501-99950)';
    }
    
    return null;
  };

  const validateCoordinate = (value, type) => {
    if (!value) return null; // Optional for manual entry
    const num = parseFloat(value);
    if (isNaN(num)) return `${type} must be a number`;
    
    if (type === 'Latitude') {
      if (num < -90 || num > 90) return 'Latitude must be between -90 and 90';
    } else if (type === 'Longitude') {
      if (num < -180 || num > 180) return 'Longitude must be between -180 and 180';
    }
    return null;
  };

  // Real-time validation
  const validateField = (name, value) => {
    let error = null;
    
    switch (name) {
      case 'address':
        error = validateAddress(value);
        break;
      case 'city':
        error = validateCity(value);
        break;
      case 'state':
        error = validateState(value);
        break;
      case 'zipCode':
        error = validateZipCode(value);
        break;
      default:
        break;
    }
    
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }));
    
    return error === null;
  };

  const validateCoordinateField = (name, value) => {
    const type = name === 'latitude' ? 'Latitude' : 'Longitude';
    const error = validateCoordinate(value, type);
    
    setValidationErrors(prev => ({
      ...prev,
      [name]: error
    }));
    
    return error === null;
  };

  // Load saved data from localStorage on component mount
  useEffect(() => {
    const savedSingleAddress = localStorage.getItem('wfs-single-address');
    const savedAddressData = localStorage.getItem('wfs-address-data');
    const savedCoordinates = localStorage.getItem('wfs-coordinates');
    const savedPrediction = localStorage.getItem('wfs-prediction');

    if (savedSingleAddress) {
      setSingleAddress(savedSingleAddress);
    }

    if (savedAddressData) {
      try {
        setAddressData(JSON.parse(savedAddressData));
      } catch (e) {
        console.error('Error loading saved address data:', e);
      }
    }

    if (savedCoordinates) {
      try {
        setCoordinates(JSON.parse(savedCoordinates));
      } catch (e) {
        console.error('Error loading saved coordinates:', e);
      }
    }

    if (savedPrediction) {
      try {
        setPrediction(JSON.parse(savedPrediction));
      } catch (e) {
        console.error('Error loading saved prediction:', e);
      }
    }
  }, []);

  // Debounced function to fetch address suggestions
  useEffect(() => {
    const fetchSuggestions = async (query) => {
      if (!query || query.length < 3) {
        setAddressSuggestionsOptions([]);
        return;
      }

      setAddressSuggestionsLoading(true);
      try {
        const response = await axios.post('http://localhost:5002/api/address-suggestions', {
          query: query
        });
        
        const suggestions = response.data.suggestions || [];
        setAddressSuggestionsOptions(suggestions.map(s => s.description));
      } catch (error) {
        console.error('Failed to fetch address suggestions:', error);
        setAddressSuggestionsOptions([]);
      } finally {
        setAddressSuggestionsLoading(false);
      }
    };

    // Debounce the API call
    const timeoutId = setTimeout(() => {
      fetchSuggestions(singleAddress);
    }, 300); // 300ms delay

    return () => clearTimeout(timeoutId);
  }, [singleAddress]);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('wfs-single-address', singleAddress);
  }, [singleAddress]);

  useEffect(() => {
    localStorage.setItem('wfs-address-data', JSON.stringify(addressData));
  }, [addressData]);

  useEffect(() => {
    localStorage.setItem('wfs-coordinates', JSON.stringify(coordinates));
  }, [coordinates]);

  useEffect(() => {
    if (prediction) {
      localStorage.setItem('wfs-prediction', JSON.stringify(prediction));
    }
  }, [prediction]);

  const clearForm = () => {
    setSingleAddress('');
    setAddressData({
      address: '',
      city: '',
      state: '',
      zipCode: '',
    });
    setCoordinates({
      latitude: '',
      longitude: '',
    });
    setPrediction(null);
    setError('');
    setAddressSuggestions([]);
    setValidationErrors({});
    
    // Clear localStorage
    localStorage.removeItem('wfs-single-address');
    localStorage.removeItem('wfs-address-data');
    localStorage.removeItem('wfs-coordinates');
    localStorage.removeItem('wfs-prediction');
  };

  const handleSingleAddressSubmit = async () => {
    if (!singleAddress.trim()) {
      setError('Please enter an address');
      return;
    }

    setSingleAddressLoading(true);
    setError('');
    setPrediction(null);

    try {
      // Geocode single address and get parsed components
      const geocodeResponse = await axios.post('http://localhost:5002/api/geocode-single', {
        address: singleAddress
      });

      const { latitude, longitude, parsed_components } = geocodeResponse.data;

      // Update coordinates
      setCoordinates({
        latitude: latitude.toString(),
        longitude: longitude.toString()
      });

      // Update address components if parsed
      if (parsed_components) {
        setAddressData({
          address: parsed_components.address || '',
          city: parsed_components.city || '',
          state: parsed_components.state || '',
          zipCode: parsed_components.zipCode || ''
        });
      }

      // Make prediction immediately
      const predictionResponse = await axios.post('http://localhost:5002/api/predict-from-address', {
        latitude: latitude,
        longitude: longitude,
        address: parsed_components?.address || singleAddress,
        city: parsed_components?.city || '',
        state: parsed_components?.state || '',
        zipCode: parsed_components?.zipCode || '',
        formatted_address: geocodeResponse.data.formatted_address || ''
      });

      // Limit to top 5 predictions
      const limitedProbabilities = predictionResponse.data.probabilities.slice(0, 5);
      
      setPrediction({
        ...predictionResponse.data,
        probabilities: limitedProbabilities
      });

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process address. Please try again.');
    } finally {
      setSingleAddressLoading(false);
    }
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    
    // Auto-format state to uppercase
    const formattedValue = name === 'state' ? value.toUpperCase() : value;
    
    setAddressData(prev => ({
      ...prev,
      [name]: formattedValue
    }));
    
    // Validate field in real-time
    validateField(name, formattedValue);
  };

  const handleCoordinateChange = (name, value) => {
    setCoordinates(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Validate coordinate in real-time
    validateCoordinateField(name, value);
  };

  const handleAddressSelect = async () => {
    setGeocoding(true);
    setError('');
    
    try {
      const fullAddress = `${addressData.address}, ${addressData.city}, ${addressData.state} ${addressData.zipCode}`.trim();
      const response = await axios.post('http://localhost:5002/api/geocode', {
        address: fullAddress
      });
      
      if (response.data.latitude && response.data.longitude) {
        setCoordinates({
          latitude: response.data.latitude,
          longitude: response.data.longitude
        });
        
        // Auto-fill address components if returned by geocoder
        if (response.data.address_components) {
          setAddressData(prev => ({
            ...prev,
            ...response.data.address_components
          }));
        }
      } else {
        setError('Could not find coordinates for this address');
      }
    } catch (err) {
      setError('Failed to geocode address. Please check the address and try again.');
    } finally {
      setGeocoding(false);
    }
  };

  const handlePredict = async () => {
    setLoading(true);
    setError('');
    setPrediction(null);

    try {
      const response = await axios.post('http://localhost:5002/api/predict-from-address', {
        latitude: parseFloat(coordinates.latitude),
        longitude: parseFloat(coordinates.longitude),
        address: addressData.address,
        city: addressData.city,
        state: addressData.state,
        zipCode: addressData.zipCode
      });

      // Limit to top 5 predictions
      const limitedProbabilities = response.data.probabilities.slice(0, 5);
      
      setPrediction({
        ...response.data,
        probabilities: limitedProbabilities
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to make prediction');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = () => {
    // Valid if we have coordinates and at least a state for the prediction
    return coordinates.latitude && coordinates.longitude && addressData.state;
  };

  // Copy to clipboard functions
  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      // You could add a toast notification here if desired
      console.log(`${type} copied to clipboard: ${text}`);
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  };

  const handleCopyLatitude = () => {
    if (coordinates.latitude) {
      copyToClipboard(coordinates.latitude, 'Latitude');
    }
  };

  const handleCopyLongitude = () => {
    if (coordinates.longitude) {
      copyToClipboard(coordinates.longitude, 'Longitude');
    }
  };

  const MapComponent = () => {
    if (!coordinates.latitude || !coordinates.longitude) return null;

    const lat = parseFloat(coordinates.latitude);
    const lng = parseFloat(coordinates.longitude);

    // Create a more precise bounding box for the specific address
    const zoom = 0.003; // Even tighter zoom for street-level view
    const bbox = `${lng-zoom},${lat-zoom},${lng+zoom},${lat+zoom}`;

    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <Box sx={{ height: 350, width: '100%', mb: 2 }}>
          <iframe
            width="100%"
            height="100%"
            style={{ border: 0, borderRadius: '8px' }}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`}
            title="Location Map"
          />
        </Box>
        <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
            📍 Location Details
          </Typography>
          
          {/* Latitude with copy button */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2">
              Latitude: {lat.toFixed(6)}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ContentCopyOutlined />}
              onClick={handleCopyLatitude}
              sx={{ minWidth: 'auto', px: 1, py: 0.5 }}
            >
              Copy
            </Button>
          </Box>
          
          {/* Longitude with copy button */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2">
              Longitude: {lng.toFixed(6)}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ContentCopyOutlined />}
              onClick={handleCopyLongitude}
              sx={{ minWidth: 'auto', px: 1, py: 0.5 }}
            >
              Copy
            </Button>
          </Box>
          
          {prediction && (
            <Typography variant="body2" sx={{ color: '#1976d2', fontWeight: 'bold', mt: 1 }}>
              WFS Node: {prediction.prediction} ({(prediction.confidence * 100).toFixed(1)}% confidence)
            </Typography>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, color: '#232F3E' }}>
        WFS Node Predictor
      </Typography>
      
      {/* Instructions Section */}
      <Card elevation={1} sx={{ mb: 3, backgroundColor: '#F8F9FA', border: '1px solid #E3F2FD' }}>
        <CardContent sx={{ py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
              <InfoOutlined sx={{ mr: 1, color: '#1976D2', mt: 0.5 }} />
              <Typography variant="h6" sx={{ color: '#1976D2', fontWeight: 'bold' }}>
                How to Use This Tool
              </Typography>
            </Box>
            <Button
              variant="text"
              onClick={() => setShowInstructions(!showInstructions)}
              startIcon={showInstructions ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
              size="small"
              sx={{ color: '#1976D2' }}
            >
              {showInstructions ? 'Hide' : 'Show'}
            </Button>
          </Box>
          
          <Collapse in={showInstructions}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold', color: '#333' }}>
                  🚀 Quick Start:
                </Typography>
                <Typography variant="body2" sx={{ mb: 2, color: '#555', lineHeight: 1.6 }}>
                  1. Type or paste an address in the search box below<br/>
                  2. Select from suggested addresses or press Enter<br/>
                  3. View your WFS node prediction and location map
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold', color: '#333' }}>
                  💡 Tips:
                </Typography>
                <Typography variant="body2" sx={{ color: '#555', lineHeight: 1.6 }}>
                  • Address suggestions appear as you type<br/>
                  • Use the detailed form for manual coordinate entry<br/>
                  • Click "Show Explanation" to understand predictions
                </Typography>
              </Grid>
            </Grid>
          </Collapse>
        </CardContent>
      </Card>
      
      <Grid container spacing={3}>
        {/* Quick Address Input */}
        <Grid item xs={12}>
          <Card elevation={2} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <SearchOutlined sx={{ mr: 1, color: '#FF9900' }} />
                <Typography variant="h6">Quick Address Lookup</Typography>
              </Box>
              
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={8}>
                  <Autocomplete
                    freeSolo
                    options={addressSuggestionsOptions}
                    value={singleAddress}
                    onChange={(event, newValue) => {
                      if (newValue) {
                        setSingleAddress(newValue);
                        
                        // Clear previous results when user selects a new address
                        if (coordinates.latitude || coordinates.longitude || prediction) {
                          setCoordinates({ latitude: '', longitude: '' });
                          setPrediction(null);
                          setError('');
                        }
                      }
                    }}
                    onInputChange={(event, newInputValue) => {
                      setSingleAddress(newInputValue);
                      
                      // Clear previous results when user starts typing a new address
                      if (newInputValue !== singleAddress && (coordinates.latitude || coordinates.longitude || prediction)) {
                        setCoordinates({ latitude: '', longitude: '' });
                        setPrediction(null);
                        setError('');
                      }
                    }}
                    loading={addressSuggestionsLoading}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        label="Enter full address (copy & paste friendly)"
                        placeholder="2626 Loftyview Dr, Torrance, CA 90505"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleSingleAddressSubmit();
                          }
                        }}
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <>
                              <LocationOnOutlined sx={{ mr: 1, color: 'action.active' }} />
                              {params.InputProps.startAdornment}
                            </>
                          ),
                          endAdornment: (
                            <>
                              {addressSuggestionsLoading ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                    renderOption={(props, option) => (
                      <Box component="li" {...props}>
                        <LocationOnOutlined sx={{ mr: 1, color: 'action.active' }} />
                        {option}
                      </Box>
                    )}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleSingleAddressSubmit}
                    disabled={!singleAddress.trim() || singleAddressLoading}
                    sx={{ py: 1.5 }}
                    startIcon={singleAddressLoading ? <CircularProgress size={20} /> : <PsychologyOutlined />}
                  >
                    {singleAddressLoading ? 'Processing...' : 'Get Prediction & Map'}
                  </Button>
                </Grid>
              </Grid>

              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Button
                  variant="text"
                  onClick={() => setShowDetailedForm(!showDetailedForm)}
                  startIcon={showDetailedForm ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
                  sx={{ color: '#232F3E' }}
                >
                  {showDetailedForm ? 'Hide' : 'Show'} Detailed Address Form
                </Button>
                <Button
                  variant="outlined"
                  onClick={clearForm}
                  startIcon={<ClearOutlined />}
                  size="small"
                >
                  Clear All
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Detailed Form - Collapsible */}
        <Grid item xs={12}>
          <Collapse in={showDetailedForm}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationOnOutlined sx={{ mr: 1, color: '#FF9900' }} />
                  <Typography variant="h6">Detailed Site Information</Typography>
                </Box>
                
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Street Address"
                      name="address"
                      value={addressData.address}
                      onChange={handleAddressChange}
                      placeholder="123 Main Street"
                      error={!!validationErrors.address}
                      helperText={validationErrors.address || "Include house number and street name"}
                      InputProps={{
                        startAdornment: <SearchOutlined sx={{ mr: 1, color: 'action.active' }} />,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="City"
                      name="city"
                      value={addressData.city}
                      onChange={handleAddressChange}
                      placeholder="New York"
                      error={!!validationErrors.city}
                      helperText={validationErrors.city || "City name"}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="State"
                      name="state"
                      value={addressData.state}
                      onChange={handleAddressChange}
                      placeholder="NY"
                      inputProps={{ maxLength: 2 }}
                      error={!!validationErrors.state}
                      helperText={validationErrors.state || "2-letter code (CA, NY, TX)"}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField
                      fullWidth
                      label="Zip Code"
                      name="zipCode"
                      value={addressData.zipCode}
                      onChange={handleAddressChange}
                      placeholder="10001"
                      inputProps={{ maxLength: 10 }}
                      error={!!validationErrors.zipCode}
                      helperText={validationErrors.zipCode || "5 digits (12345) or 9 digits (12345-6789)"}
                    />
                  </Grid>
                  
                  {/* Geocode Button */}
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={handleAddressSelect}
                      disabled={
                        !addressData.address || 
                        !addressData.city || 
                        !addressData.state || 
                        !addressData.zipCode ||
                        geocoding ||
                        validationErrors.address ||
                        validationErrors.city ||
                        validationErrors.state ||
                        validationErrors.zipCode
                      }
                      startIcon={geocoding ? <CircularProgress size={20} /> : <SearchOutlined />}
                      sx={{ mb: 2 }}
                    >
                      {geocoding ? 'Finding Location...' : 'Find Coordinates'}
                    </Button>
                  </Grid>

                  {/* Manual coordinate entry option */}
                  <Grid item xs={12}>
                    <Typography variant="body2" sx={{ mt: 2, mb: 1, color: 'text.secondary' }}>
                      Or enter coordinates manually:
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Latitude"
                      type="number"
                      value={coordinates.latitude}
                      onChange={(e) => handleCoordinateChange('latitude', e.target.value)}
                      placeholder="40.7128"
                      inputProps={{ step: 'any', min: -90, max: 90 }}
                      error={!!validationErrors.latitude}
                      helperText={validationErrors.latitude || "Between -90 and 90"}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Longitude"
                      type="number"
                      value={coordinates.longitude}
                      onChange={(e) => handleCoordinateChange('longitude', e.target.value)}
                      placeholder="-74.0060"
                      inputProps={{ step: 'any', min: -180, max: 180 }}
                      error={!!validationErrors.longitude}
                      helperText={validationErrors.longitude || "Between -180 and 180"}
                    />
                  </Grid>

                  {/* Show coordinates when found */}
                  {coordinates.latitude && coordinates.longitude && (
                    <Grid item xs={12}>
                      <Alert severity="success" sx={{ mb: 2 }}>
                        Location: {parseFloat(coordinates.latitude).toFixed(4)}, {parseFloat(coordinates.longitude).toFixed(4)}
                      </Alert>
                    </Grid>
                  )}
                </Grid>

                <Grid container spacing={2} sx={{ mt: 2 }}>
                  <Grid item xs={12}>
                    <Button
                      fullWidth
                      variant="contained"
                      onClick={handlePredict}
                      disabled={!isFormValid() || loading}
                      sx={{ py: 1.5 }}
                      startIcon={loading ? <CircularProgress size={20} /> : <PsychologyOutlined />}
                    >
                      {loading ? 'Predicting...' : 'Predict WFS Node'}
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Collapse>
        </Grid>

        {/* Results and Map */}
        {(coordinates.latitude && coordinates.longitude) && (
          <>
            {/* Map */}
            <Grid item xs={12} md={6}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <MapOutlined sx={{ mr: 1, color: '#FF9900' }} />
                    <Typography variant="h6">Location Map</Typography>
                  </Box>
                  <MapComponent />
                  {coordinates.latitude && coordinates.longitude && (
                    <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                      Coordinates: {parseFloat(coordinates.latitude).toFixed(4)}, {parseFloat(coordinates.longitude).toFixed(4)}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Prediction Results */}
            <Grid item xs={12} md={6}>
              <Card elevation={2}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CheckCircleOutlined sx={{ mr: 1, color: '#FF9900' }} />
                    <Typography variant="h6">Prediction Results</Typography>
                  </Box>

                  {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {error}
                    </Alert>
                  )}

                  {prediction ? (
                    <Box>
                      <Paper sx={{ p: 2, mb: 2, backgroundColor: '#F0F8FF' }}>
                        <Typography variant="h5" sx={{ color: '#232F3E', mb: 1 }}>
                          Recommended WFS Node
                        </Typography>
                        <Chip
                          label={prediction.prediction}
                          color="primary"
                          size="large"
                          sx={{ fontSize: '1.1rem', py: 2 }}
                        />
                        <Typography variant="body1" sx={{ mt: 1 }}>
                          Confidence: {(prediction.confidence * 100).toFixed(1)}%
                        </Typography>
                      </Paper>

                      <Divider sx={{ my: 2 }} />

                      <Typography variant="h6" gutterBottom>
                        Top 5 Node Probabilities
                      </Typography>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {prediction.probabilities?.map((prob, index) => (
                          <Box
                            key={index}
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              p: 1,
                              backgroundColor: prob.probability === prediction.confidence ? '#FFF3E0' : '#F5F5F5',
                              borderRadius: 1,
                            }}
                          >
                            <Typography variant="body2">{prob.node}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                              {(prob.probability * 100).toFixed(1)}%
                            </Typography>
                          </Box>
                        ))}
                      </Box>

                      {/* Explanation Section */}
                      {prediction.explanation && (
                        <>
                          <Divider sx={{ my: 2 }} />
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                            <Typography variant="h6">
                              Why {prediction.prediction}?
                            </Typography>
                            <Button
                              variant="text"
                              onClick={() => setShowExplanation(!showExplanation)}
                              startIcon={showExplanation ? <ExpandLessOutlined /> : <ExpandMoreOutlined />}
                              size="small"
                              sx={{ color: '#FF9900' }}
                            >
                              {showExplanation ? 'Hide' : 'Show'} Explanation
                            </Button>
                          </Box>

                          <Collapse in={showExplanation}>
                            <Paper sx={{ p: 2, backgroundColor: '#FFF8E1', border: '1px solid #FFE082' }}>
                              {/* Summary */}
                              <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                                <LightbulbOutlined sx={{ mr: 1, color: '#FF9900', mt: 0.5 }} />
                                <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#E65100' }}>
                                  {prediction.explanation.summary}
                                </Typography>
                              </Box>

                              {/* Key Factors */}
                              {prediction.explanation.factors && prediction.explanation.factors.length > 0 && (
                                <Box sx={{ mb: 2 }}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: '#BF360C' }}>
                                    Key Factors:
                                  </Typography>
                                  {prediction.explanation.factors.map((factor, index) => (
                                    <Typography key={index} variant="body2" sx={{ mb: 0.5, pl: 1 }}>
                                      • {factor}
                                    </Typography>
                                  ))}
                                </Box>
                              )}

                              {/* Geographic Analysis */}
                              {prediction.explanation.geographic_analysis && (
                                <Box sx={{ mb: 2 }}>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: '#BF360C' }}>
                                    Geographic Analysis:
                                  </Typography>
                                  <Typography variant="body2" sx={{ mb: 1, pl: 1 }}>
                                    • Distance to {prediction.prediction}: {prediction.explanation.geographic_analysis.distance_to_recommended}
                                  </Typography>
                                  {prediction.explanation.geographic_analysis.closest_alternatives && 
                                   prediction.explanation.geographic_analysis.closest_alternatives.length > 0 && (
                                    <>
                                      <Typography variant="body2" sx={{ mb: 0.5, pl: 1 }}>
                                        • Closest alternatives:
                                      </Typography>
                                      {prediction.explanation.geographic_analysis.closest_alternatives.map((alt, index) => (
                                        <Typography key={index} variant="body2" sx={{ mb: 0.5, pl: 2 }}>
                                          - {alt.node}: {alt.distance} ({alt.distance_difference})
                                        </Typography>
                                      ))}
                                    </>
                                  )}
                                </Box>
                              )}

                              {/* Methodology */}
                              {prediction.explanation.methodology && (
                                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #FFE082' }}>
                                  <Typography variant="caption" sx={{ color: '#8D6E63', fontStyle: 'italic' }}>
                                    <InfoOutlined sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                                    {prediction.explanation.methodology}
                                  </Typography>
                                </Box>
                              )}
                            </Paper>
                          </Collapse>
                        </>
                      )}
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4, color: '#666' }}>
                      <PsychologyOutlined sx={{ fontSize: 48, mb: 2, opacity: 0.5 }} />
                      <Typography variant="body1">
                        Enter an address above to see prediction and map
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default PredictorTab;
