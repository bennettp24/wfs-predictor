# WFS Node Predictor - Quick Reference Card

## 🚀 Getting Started
1. **Open**: http://localhost:3000
2. **Fill Address**: Street, City, State, Zip
3. **Find Coordinates**: Click button or enter manually
4. **Get Prediction**: Click "Predict WFS Node"

## ✅ Input Format Requirements

| Field | Format | Example | Notes |
|-------|--------|---------|-------|
| **Street Address** | House# + Street | `123 Main Street` | Must include number |
| **City** | Letters only | `New York` | No numbers/symbols |
| **State** | 2-letter code | `CA`, `NY`, `TX` | Auto-converts to uppercase |
| **Zip Code** | 5 or 9 digits | `90210` or `12345-6789` | Numbers only |
| **Latitude** | -90 to 90 | `40.7128` | Optional manual entry |
| **Longitude** | -180 to 180 | `-74.0060` | Optional manual entry |

## 🎯 Validation Rules

### ❌ Common Mistakes
- `Main Street` → ✅ `123 Main Street` (missing house number)
- `New York123` → ✅ `New York` (no numbers in city)
- `California` → ✅ `CA` (use 2-letter abbreviation)
- `1234` → ✅ `12345` (zip code too short)
- `hello` → ✅ `90210` (zip must be numbers)

### ✅ Valid Examples
- **Address**: `2626 Loftyview Dr`
- **City**: `St. Mary's`, `Winston-Salem` (punctuation OK)
- **State**: `CA`, `NY`, `TX` (any US state)
- **Zip**: `90505`, `12345-6789`

## 🌍 Supported Locations

### Instant Recognition (No Internet Required)
New York, Los Angeles, Chicago, Houston, Seattle, Miami, Denver, Atlanta, Phoenix, Philadelphia, Chattanooga, Torrance, Nashville, Memphis, Knoxville, Dallas, San Antonio, Austin, Orlando, Tampa

### Universal Support (Internet Required)
- Any US street address
- International addresses
- Rural/remote locations
- Business names & landmarks

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| **Red field highlighting** | Fix the error shown in helper text |
| **"Address not found"** | Try manual coordinates |
| **Button disabled** | Fill all required fields correctly |
| **Slow geocoding** | Wait up to 30 seconds, or use manual entry |
| **"Model not loaded"** | Check that backend is running with CSV file |

## 📊 Understanding Results

### Confidence Levels
- **80-100%**: Very reliable ✅
- **60-79%**: Good prediction ⚠️
- **40-59%**: Less certain ❓

### What You Get
- **Primary Recommendation**: Best WFS node
- **Confidence Score**: How certain the model is
- **All Probabilities**: Alternative options ranked

## 💾 Data Management

### Auto-Save Features
- ✅ Form data saves as you type
- ✅ Survives page refresh
- ✅ Persists across browser sessions

### Manual Controls
- **Clear Form**: Resets everything for new prediction
- **Browser Close**: Clears all saved data

## 🆘 Quick Help

### Can't Find Address?
1. Check spelling and format
2. Try major city name only
3. Use manual coordinates as backup

### Prediction Failed?
1. Verify coordinates are present
2. Check state field is filled
3. Ensure backend is running

### Need Exact Coordinates?
- Use Google Maps: Right-click → "What's here?"
- GPS apps show lat/lng coordinates
- Online geocoding tools

---

## 📞 Support Checklist

Before asking for help:
- [ ] Both servers running (frontend:3000, backend:5002)
- [ ] All required fields filled correctly
- [ ] Tried manual coordinates
- [ ] Checked browser console (F12) for errors
- [ ] Verified `site_directory.csv` file exists

**Quick Test**: Try address `2626 Loftyview Dr, Torrance, CA 90505` - should work instantly!
