# WFS Node Predictor - Harmony App

A modern web application built for the Amazon Harmony platform that predicts which WFS (Workforce Staffing) node a new site should be assigned to based on geographic and administrative data.

## Features

### 🎯 Predictor Tab
- Interactive form for entering new site coordinates
- Real-time WFS node predictions with confidence scores
- Visual display of all node probabilities
- Input validation and error handling

### 📊 Model Dashboard
- Model performance metrics and accuracy
- Feature importance visualization
- WFS node centroids mapping
- Model retraining capabilities
- Classification report display

### 📈 Site History
- Complete prediction history with filtering
- Search by node or prediction ID
- Date-based filtering
- CSV export functionality
- Statistics dashboard

## Architecture

### Frontend (React)
- **Framework**: React 18 with Material-UI components
- **Routing**: React Router for navigation
- **Styling**: Amazon/Harmony design system colors and fonts
- **Charts**: Recharts for data visualization
- **HTTP Client**: Axios for API communication

### Backend (Flask)
- **Framework**: Flask with CORS support
- **ML Integration**: Direct integration with existing wfs_predictor.py
- **Database**: SQLite for prediction history storage
- **API**: RESTful endpoints for all functionality

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- Python 3.7+
- Your existing `site_directory.csv` file

### Backend Setup
```bash
cd harmony-app/backend

# Install Python dependencies
pip install -r requirements.txt

# Copy your CSV file to the backend directory
cp ../../site_directory.csv .

# Start the Flask API server
python app.py
```

The backend will start on `http://localhost:5000`

### Frontend Setup
```bash
cd harmony-app

# Install Node.js dependencies
npm install

# Start the React development server
npm start
```

The frontend will start on `http://localhost:3000`

## API Endpoints

### Core Prediction
- `POST /api/predict` - Make a prediction for a new site
- `GET /api/model-info` - Get model status and metrics
- `POST /api/retrain` - Retrain the model with current data

### History & Data
- `GET /api/predictions` - Get prediction history
- `GET /api/predictions/export` - Export predictions as CSV
- `GET /api/health` - Health check endpoint

## Usage

📖 **For detailed usage instructions, see [USER_GUIDE.md](USER_GUIDE.md)**

### Making Predictions
1. Navigate to the **Predictor** tab
2. Enter a complete address (street, city, state, zip code)
3. Click "Find Coordinates" to automatically geocode the address
4. Click "Predict WFS Node" to get the recommendation with confidence scores

### Input Validation & Requirements
- **Street Address**: Must include house number (e.g., "123 Main St")
- **City**: Letters, spaces, hyphens, apostrophes only
- **State**: 2-letter US state abbreviation (auto-converts to uppercase)
- **Zip Code**: 5-digit (12345) or 9-digit (12345-6789) format
- **Coordinates**: Manual entry option with validation (-90 to 90 lat, -180 to 180 lng)

### Viewing Model Performance
1. Go to the **Dashboard** tab
2. View model accuracy, training metrics, and feature importance
3. See WFS node centroids and their geographic distribution
4. Retrain the model if needed

### Analyzing History
1. Visit the **History** tab
2. View all past predictions with filtering options
3. Export data for further analysis
4. Monitor prediction patterns and confidence trends

## Integration with Existing WFS Tools

This Harmony app is designed to integrate seamlessly with your existing WFS Startup Address Tool:

### As a New Tab
- Add the predictor functionality as a new tab in your existing navigation
- Reuse authentication and user management systems
- Share data sources and maintain consistent styling

### Standalone Deployment
- Deploy as an independent Harmony app
- Integrate via API calls from other tools
- Embed components in existing dashboards

## Data Requirements

Your `site_directory.csv` should contain:
- `latitude` - Site latitude coordinates
- `longitude` - Site longitude coordinates
- `wfsNode` - Current WFS node assignment
- `stateProvincePrefecture` - State/province information
- `wfsRegion` - WFS region information

## Deployment

### Development
```bash
# Terminal 1: Backend
cd harmony-app/backend && python app.py

# Terminal 2: Frontend
cd harmony-app && npm start
```

### Production
```bash
# Build React app
cd harmony-app && npm run build

# Deploy to Harmony platform
# (Follow your organization's Harmony deployment process)
```

## Customization

### Styling
- Modify `src/App.css` for custom styling
- Update theme colors in `src/App.js`
- Amazon/Harmony design tokens are pre-configured

### Features
- Add new tabs by creating components in `src/components/`
- Extend API functionality in `backend/app.py`
- Customize prediction logic in the existing `wfs_predictor.py`

## Troubleshooting

### Common Issues

**Model won't load:**
- Ensure `site_directory.csv` is in the backend directory
- Check that all required columns are present
- Verify CSV encoding (the app handles multiple encodings automatically)

**API connection errors:**
- Confirm backend is running on port 5000
- Check CORS configuration if accessing from different domains
- Verify firewall settings for local development

**Prediction errors:**
- Ensure state and region codes match your training data encodings
- Check that coordinates are valid (latitude: -90 to 90, longitude: -180 to 180)

## Support

For issues related to:
- **ML Model**: Check the original `wfs_predictor.py` documentation
- **Harmony Platform**: Follow your organization's Harmony support process
- **App Functionality**: Review the component code and API endpoints

## License

This application integrates with your existing WFS prediction model and follows your organization's licensing requirements.
