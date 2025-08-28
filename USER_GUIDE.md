# WFS Node Predictor - User Guide

## 🎯 Overview
The WFS Node Predictor is a machine learning-powered tool that predicts the optimal Workforce Staffing (WFS) node assignment for any given location. Simply enter an address, and the system will recommend the best WFS node based on your training data.

## 🚀 Getting Started

### 1. Access the Application
- Open your web browser and navigate to: **http://localhost:3000**
- The application will load with the WFS Node Predictor interface

### 2. Enter Site Information
Fill out the address form with the following required fields:

#### **Street Address** (Required)
- **Format**: Must include house number and street name
- **Examples**: 
  - ✅ "123 Main Street"
  - ✅ "2626 Loftyview Dr"
  - ❌ "Main Street" (missing house number)
- **Validation**: Minimum 3 characters, must contain at least one number

#### **City** (Required)
- **Format**: City name using letters, spaces, hyphens, apostrophes, and periods only
- **Examples**:
  - ✅ "New York"
  - ✅ "St. Mary's"
  - ✅ "Winston-Salem"
  - ❌ "New York123" (no numbers allowed)
- **Validation**: Minimum 2 characters, letters and punctuation only

#### **State** (Required)
- **Format**: 2-letter US state abbreviation
- **Examples**:
  - ✅ "CA", "NY", "TX", "FL"
  - ❌ "California" (must be abbreviation)
  - ❌ "XY" (invalid state code)
- **Auto-formatting**: Automatically converts to uppercase (ca → CA)
- **Validation**: Must be valid US state or DC

#### **Zip Code** (Required)
- **Format**: 5-digit or 9-digit US zip code
- **Examples**:
  - ✅ "90210"
  - ✅ "12345-6789"
  - ❌ "1234" (too short)
  - ❌ "abcde" (letters not allowed)
- **Validation**: Numbers only, proper length

### 3. Get Coordinates

#### **Option A: Automatic Geocoding**
1. Fill out all address fields
2. Click **"Find Coordinates"**
3. The system will automatically find the latitude and longitude
4. A green success message will show the coordinates

#### **Option B: Manual Entry**
1. Skip the address fields or use as backup
2. Enter coordinates directly:
   - **Latitude**: Between -90 and 90 (e.g., 40.7128)
   - **Longitude**: Between -180 and 180 (e.g., -74.0060)

### 4. Get WFS Node Prediction
1. Ensure you have valid coordinates and state information
2. Click **"Predict WFS Node"**
3. View your results:
   - **Recommended Node**: Primary recommendation with confidence score
   - **All Probabilities**: Complete ranking of all possible nodes

### 5. Managing Your Data

#### **Clear Form**
- Click **"Clear Form"** to reset all fields for a new prediction
- This clears the current session but preserves your data until you leave the page

#### **Data Persistence**
- Your form data automatically saves as you type
- Data persists across page refreshes and browser sessions
- Only clears when you manually click "Clear Form" or close the browser

## 📍 Supported Locations

### **Instant Recognition Cities**
These cities are recognized immediately without external geocoding:
- New York, Los Angeles, Chicago, Houston, Seattle
- Miami, Denver, Atlanta, Phoenix, Philadelphia
- Chattanooga, Torrance, Nashville, Memphis, Knoxville
- Dallas, San Antonio, Austin, Orlando, Tampa

### **Universal Address Support**
The system uses multiple geocoding services to handle:
- ✅ Any US street address
- ✅ International addresses
- ✅ Rural and remote locations
- ✅ Business names and landmarks
- ✅ Partial addresses (city/state only)

## 🎯 Understanding Results

### **Confidence Scores**
- **High (80-100%)**: Very reliable prediction
- **Medium (60-79%)**: Good prediction with some uncertainty
- **Low (40-59%)**: Less certain, consider additional factors

### **Node Probabilities**
- Shows all possible WFS nodes ranked by likelihood
- Helps you understand alternative options
- Useful for capacity planning and backup assignments

## ⚠️ Troubleshooting

### **Geocoding Issues**
- **"Address not found"**: Try entering coordinates manually
- **Slow response**: The system tries multiple services; wait up to 30 seconds
- **Invalid address**: Check spelling and format requirements

### **Validation Errors**
- **Red field highlighting**: Fix the specific error shown in the helper text
- **Button disabled**: Ensure all required fields are valid
- **State errors**: Use 2-letter abbreviations (CA, not California)

### **Prediction Problems**
- **"Model not loaded"**: Contact administrator to check training data
- **No coordinates**: Complete the geocoding step first
- **Missing state**: State field is required for predictions

## 📊 Data Requirements

### **Training Data**
The system uses your `site_directory.csv` file containing:
- Existing site locations (latitude, longitude)
- State/province information
- WFS region assignments
- Historical node assignments

### **Automatic Mapping**
The system automatically:
- Maps state abbreviations to your training data encodings
- Determines WFS regions based on geographic proximity
- Uses machine learning to predict optimal node assignments

## 🔒 Data Privacy

### **Local Storage**
- Form data is stored locally in your browser
- No data is sent to external servers except for geocoding
- Clear your browser data to remove all stored information

### **Geocoding Services**
- Uses free, public geocoding services (OpenStreetMap, ArcGIS)
- No API keys or registration required
- Address data is only used for coordinate lookup

## 📞 Support

### **Common Issues**
1. **App won't load**: Check that both frontend (port 3000) and backend (port 5002) are running
2. **Predictions fail**: Verify your `site_directory.csv` file is properly formatted
3. **Geocoding timeout**: Use manual coordinate entry as backup

### **Getting Help**
- Check the browser console (F12) for error messages
- Verify all required fields are filled and valid
- Try clearing the form and starting fresh
- Use manual coordinates if geocoding fails

---

## 🎉 Quick Start Example

1. **Enter Address**: "2626 Loftyview Dr"
2. **Enter City**: "Torrance"
3. **Enter State**: "CA" (auto-converts to uppercase)
4. **Enter Zip**: "90505"
5. **Click**: "Find Coordinates" → Success! Shows coordinates
6. **Click**: "Predict WFS Node" → Shows recommended node with confidence

**Result**: Get your WFS node recommendation in seconds!
