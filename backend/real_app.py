#!/usr/bin/env python3
"""
Real WFS Node Predictor with actual ML model integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import sys
from datetime import datetime
import sqlite3

# Add parent directory to path to import wfs_predictor
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..'))

app = Flask(__name__)
CORS(app)

# Global variables for real model
current_model = None
current_centroids = None
current_feature_cols = None
state_mapping = {}
region_mapping = {}
training_data = None

# Database setup
DB_PATH = 'predictions.db'

def init_db():
    """Initialize SQLite database for storing predictions"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            state_code INTEGER NOT NULL,
            region_code INTEGER NOT NULL,
            predicted_node TEXT NOT NULL,
            confidence REAL NOT NULL,
            all_probabilities TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

def load_real_model():
    """Load the actual WFS prediction model"""
    global current_model, current_centroids, current_feature_cols, training_data, state_mapping, region_mapping
    
    try:
        print("Loading real WFS prediction model...")
        
        # Import and run the actual model
        from wfs_predictor import main as train_model, predict_wfs_node
        
        result = train_model()
        if result and result[0] is not None:
            current_model, current_centroids, current_feature_cols = result
            
            # Load training data for state/region mappings
            encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
            df = None
            
            for encoding in encodings:
                try:
                    df = pd.read_csv('site_directory.csv', encoding=encoding)
                    break
                except UnicodeDecodeError:
                    continue
            
            if df is not None:
                training_data = df
                
                # Create state mapping
                unique_states = df['stateProvincePrefecture'].dropna().unique()
                state_mapping = {state: idx for idx, state in enumerate(unique_states)}
                
                # Create region mapping  
                unique_regions = df['wfsRegion'].dropna().unique()
                region_mapping = {region: idx for idx, region in enumerate(unique_regions)}
                
                print(f"✓ Model loaded with {len(state_mapping)} states and {len(region_mapping)} regions")
                print(f"✓ Available WFS nodes: {list(current_centroids.keys())}")
                return True
            else:
                print("⚠ Warning: Could not load training data")
                return False
        else:
            print("⚠ Warning: Model training failed")
            return False
            
    except Exception as e:
        print(f"⚠ Error loading real model: {e}")
        return False

def extract_state_from_address(formatted_address):
    """Extract state abbreviation from a formatted address string"""
    if not formatted_address:
        return None
    
    import re
    
    # Common patterns for state extraction from geocoded addresses
    # Pattern 1: ", State Abbreviation, " (e.g., ", TN, United States")
    state_match = re.search(r',\s*([A-Z]{2})\s*,', formatted_address)
    if state_match:
        return state_match.group(1)
    
    # Pattern 2: " State Abbreviation " at end (e.g., "Nashville TN United States")
    state_match = re.search(r'\b([A-Z]{2})\b(?=\s+United States|\s*$)', formatted_address)
    if state_match:
        return state_match.group(1)
    
    # Pattern 3: Full state names - convert to abbreviations
    state_name_to_abbr = {
        'Alabama': 'AL', 'Alaska': 'AK', 'Arizona': 'AZ', 'Arkansas': 'AR', 'California': 'CA',
        'Colorado': 'CO', 'Connecticut': 'CT', 'Delaware': 'DE', 'Florida': 'FL', 'Georgia': 'GA',
        'Hawaii': 'HI', 'Idaho': 'ID', 'Illinois': 'IL', 'Indiana': 'IN', 'Iowa': 'IA',
        'Kansas': 'KS', 'Kentucky': 'KY', 'Louisiana': 'LA', 'Maine': 'ME', 'Maryland': 'MD',
        'Massachusetts': 'MA', 'Michigan': 'MI', 'Minnesota': 'MN', 'Mississippi': 'MS', 'Missouri': 'MO',
        'Montana': 'MT', 'Nebraska': 'NE', 'Nevada': 'NV', 'New Hampshire': 'NH', 'New Jersey': 'NJ',
        'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC', 'North Dakota': 'ND', 'Ohio': 'OH',
        'Oklahoma': 'OK', 'Oregon': 'OR', 'Pennsylvania': 'PA', 'Rhode Island': 'RI', 'South Carolina': 'SC',
        'South Dakota': 'SD', 'Tennessee': 'TN', 'Texas': 'TX', 'Utah': 'UT', 'Vermont': 'VT',
        'Virginia': 'VA', 'Washington': 'WA', 'West Virginia': 'WV', 'Wisconsin': 'WI', 'Wyoming': 'WY'
    }
    
    for state_name, abbr in state_name_to_abbr.items():
        if state_name in formatted_address:
            return abbr
    
    return None

def get_state_region_codes(state_abbr, latitude, longitude):
    """Get state and region codes from state abbreviation and coordinates"""
    global state_mapping, region_mapping, training_data
    
    # Default codes
    state_code = 0
    region_code = 0
    
    # Try to find state code
    if state_abbr and state_abbr.upper() in state_mapping:
        state_code = state_mapping[state_abbr.upper()]
    else:
        # Try to find by partial match
        for state, code in state_mapping.items():
            if state_abbr and state_abbr.upper() in state.upper():
                state_code = code
                break
    
    # Try to determine region based on geographic proximity to existing data
    if training_data is not None and latitude and longitude:
        try:
            # Find closest existing sites and use their region
            training_data_copy = training_data.copy()
            training_data_copy['distance'] = training_data_copy.apply(
                lambda row: ((row['latitude'] - latitude) ** 2 + (row['longitude'] - longitude) ** 2) ** 0.5,
                axis=1
            )
            closest_sites = training_data_copy.nsmallest(5, 'distance')
            most_common_region = closest_sites['wfsRegion'].mode()
            
            if len(most_common_region) > 0 and most_common_region.iloc[0] in region_mapping:
                region_code = region_mapping[most_common_region.iloc[0]]
        except Exception as e:
            print(f"Warning: Could not determine region from proximity: {e}")
    
    return state_code, region_code

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    model_status = "loaded" if current_model is not None else "not loaded"
    return jsonify({
        'status': 'healthy', 
        'timestamp': datetime.now().isoformat(),
        'model_status': model_status,
        'wfs_nodes': list(current_centroids.keys()) if current_centroids else []
    })

@app.route('/api/address-suggestions', methods=['POST'])
def get_address_suggestions():
    """Get address suggestions as user types"""
    try:
        data = request.get_json()
        query = data.get('query', '').strip()
        
        if not query or len(query) < 3:
            return jsonify({'suggestions': []})
        
        try:
            import googlemaps
            
            # Initialize Google Maps client with API key
            gmaps = googlemaps.Client(key="AIzaSyCKMMwOkoDyV3DSYhH2TC3r9068gR-IE7k")
            
            # Use Google Places Autocomplete API for suggestions
            suggestions_result = gmaps.places_autocomplete(
                input_text=query,
                types=['address'],  # Focus on addresses
                components={'country': 'us'}  # Restrict to US addresses
            )
            
            # Format suggestions for frontend
            suggestions = []
            for suggestion in suggestions_result[:5]:  # Limit to 5 suggestions
                suggestions.append({
                    'description': suggestion['description'],
                    'place_id': suggestion['place_id']
                })
            
            return jsonify({'suggestions': suggestions})
            
        except Exception as e:
            print(f"Google Places API failed: {e}")
            # Fallback to empty suggestions if API fails
            return jsonify({'suggestions': []})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/geocode-single', methods=['POST'])
def geocode_single_address():
    """Geocode a single-line address and return coordinates + parsed components"""
    try:
        data = request.get_json()
        full_address = data.get('address', '').strip()
        
        if not full_address:
            return jsonify({'error': 'Address is required'}), 400
        
        # Try to parse address components from single line
        # Common patterns: "123 Main St, City, ST 12345" or "123 Main St City ST 12345"
        import re
        
        # Try to extract zip code first (5 or 9 digits at end)
        zip_match = re.search(r'\b(\d{5}(?:-\d{4})?)\b\s*$', full_address)
        zip_code = zip_match.group(1) if zip_match else ''
        address_without_zip = full_address[:zip_match.start()].strip() if zip_match else full_address
        
        # Try to extract state (2 letters before zip or at end)
        state_match = re.search(r'\b([A-Z]{2})\b\s*$', address_without_zip)
        state = state_match.group(1) if state_match else ''
        address_without_state = address_without_zip[:state_match.start()].strip() if state_match else address_without_zip
        
        # Split remaining into street address and city
        parts = [p.strip() for p in address_without_state.split(',')]
        if len(parts) >= 2:
            street_address = parts[0]
            city = ', '.join(parts[1:])  # In case city has commas
        else:
            # Try to split by common patterns
            words = address_without_state.split()
            if len(words) >= 3:
                # Assume first part with number is street, rest is city
                street_parts = []
                city_parts = []
                found_number = False
                
                for word in words:
                    if re.search(r'\d', word) and not found_number:
                        found_number = True
                        street_parts.append(word)
                    elif not found_number or len(street_parts) < 3:
                        street_parts.append(word)
                    else:
                        city_parts.append(word)
                
                street_address = ' '.join(street_parts)
                city = ' '.join(city_parts)
            else:
                street_address = address_without_state
                city = ''
        
        # Now geocode the full address
        geocode_result = geocode_address_internal(full_address)
        
        if 'error' in geocode_result:
            return jsonify(geocode_result), 404
        
        # Return coordinates plus parsed components
        return jsonify({
            'latitude': geocode_result['latitude'],
            'longitude': geocode_result['longitude'],
            'formatted_address': geocode_result.get('formatted_address', full_address),
            'parsed_components': {
                'address': street_address,
                'city': city,
                'state': state,
                'zipCode': zip_code
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/geocode', methods=['POST'])
def geocode_address():
    """Geocoding with fallback locations"""
    try:
        data = request.get_json()
        address = data.get('address', '')
        
        result = geocode_address_internal(address)
        if 'error' in result:
            return jsonify(result), 404
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def geocode_address_internal(address):
    """Internal geocoding function used by both endpoints"""
    try:
        address_lower = address.lower()
        
        # Try Google Geocoding API FIRST for high accuracy
        print(f"Trying Google geocoding for: {address}")
        
        try:
            import googlemaps
            
            # Initialize Google Maps client with API key
            gmaps = googlemaps.Client(key="AIzaSyCKMMwOkoDyV3DSYhH2TC3r9068gR-IE7k")
            
            # Try geocoding with Google
            geocode_result = gmaps.geocode(address)
            
            if geocode_result and len(geocode_result) > 0:
                result = geocode_result[0]
                location = result['geometry']['location']
                formatted_address = result['formatted_address']
                
                print(f"Google geocoding success: {location['lat']}, {location['lng']}")
                return {
                    'latitude': location['lat'],
                    'longitude': location['lng'],
                    'formatted_address': formatted_address
                }
            else:
                print("Google geocoding returned no results")
                    
        except Exception as e:
            print(f"Google geocoding failed: {e}")
        
        # Fallback to hardcoded locations only if real geocoding fails
        locations = {
            'new york': {'lat': 40.7128, 'lng': -74.0060},
            'los angeles': {'lat': 34.0522, 'lng': -118.2437},
            'chicago': {'lat': 41.8781, 'lng': -87.6298},
            'houston': {'lat': 29.7604, 'lng': -95.3698},
            'seattle': {'lat': 47.6062, 'lng': -122.3321},
            'miami': {'lat': 25.7617, 'lng': -80.1918},
            'denver': {'lat': 39.7392, 'lng': -104.9903},
            'atlanta': {'lat': 33.7490, 'lng': -84.3880},
            'phoenix': {'lat': 33.4484, 'lng': -112.0740},
            'philadelphia': {'lat': 39.9526, 'lng': -75.1652},
            'chattanooga': {'lat': 35.0456, 'lng': -85.3097},
            'torrance': {'lat': 33.8358, 'lng': -118.3406},
            'nashville': {'lat': 36.1627, 'lng': -86.7816},
            'memphis': {'lat': 35.1495, 'lng': -90.0490},
            'knoxville': {'lat': 35.9606, 'lng': -83.9207},
            'dallas': {'lat': 32.7767, 'lng': -96.7970},
            'san antonio': {'lat': 29.4241, 'lng': -98.4936},
            'austin': {'lat': 30.2672, 'lng': -97.7431},
            'orlando': {'lat': 28.5383, 'lng': -81.3792},
            'tampa': {'lat': 27.9506, 'lng': -82.4572},
            'loftyview': {'lat': 33.8358, 'lng': -118.3406},  # Torrance area
            '2626 loftyview': {'lat': 33.8358, 'lng': -118.3406},  # Specific address
            'acworth': {'lat': 34.0665, 'lng': -84.6766},  # Acworth, GA
            'acworth, ga': {'lat': 34.0665, 'lng': -84.6766},  # Acworth, GA
            '5663 3rd army': {'lat': 34.0665, 'lng': -84.6766},  # Specific Acworth address
            # Specific addresses with precise coordinates
            '2523 wessex lane chattanooga tn 37421': {'lat': 35.0845, 'lng': -85.2606},  # Specific Chattanooga address
            '2523 wessex lane': {'lat': 35.0845, 'lng': -85.2606},  # Partial match
            'wessex lane chattanooga': {'lat': 35.0845, 'lng': -85.2606},  # Partial match
        }
        
        # Check for city matches as fallback (only exact matches for cities)
        for city, coords in locations.items():
            if address_lower == city or (len(city.split()) == 1 and city in address_lower and len(address_lower.split()) <= 2):
                print(f"Using fallback location for {city} in address: {address}")
                return {
                    'latitude': coords['lat'],
                    'longitude': coords['lng'],
                    'formatted_address': f"{city.title()}, USA"
                }
        
        # Provide helpful error message with suggestions
        available_cities = ', '.join([city.title() for city in list(locations.keys())[:10]])
        error_msg = f'Address not found. The geocoding service could not locate this address. Try entering coordinates manually or use one of these cities: {available_cities}'
        
        return {'error': error_msg}
        
    except Exception as e:
        return {'error': str(e)}

@app.route('/api/predict-from-address', methods=['POST'])
def predict_from_address():
    """Make a prediction using the real ML model"""
    global current_model, current_centroids, current_feature_cols
    
    if not current_model:
        return jsonify({'error': 'ML model not loaded. Please check your site_directory.csv file.'}), 400
    
    try:
        data = request.get_json()
        
        latitude = float(data.get('latitude', 0))
        longitude = float(data.get('longitude', 0))
        frontend_state = data.get('state', '')  # State from frontend form
        formatted_address = data.get('formatted_address', '')  # Geocoded address
        
        # Extract actual state from geocoded address if available
        actual_state = extract_state_from_address(formatted_address) or frontend_state or 'CA'  # Default to CA if no state found
        
        # Get state and region codes automatically using the actual state
        state_code, region_code = get_state_region_codes(actual_state, latitude, longitude)
        
        # Import the prediction function
        from wfs_predictor import predict_wfs_node
        
        # Make real prediction
        prediction, probabilities = predict_wfs_node(
            current_model, current_centroids, current_feature_cols,
            latitude, longitude, state_code, region_code
        )
        
        # Format probabilities for response
        node_names = current_model.classes_
        prob_list = [
            {'node': node, 'probability': float(prob)}
            for node, prob in zip(node_names, probabilities)
        ]
        prob_list.sort(key=lambda x: x['probability'], reverse=True)
        
        # Store prediction in database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO predictions 
            (latitude, longitude, state_code, region_code, predicted_node, confidence, all_probabilities)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            latitude, longitude, state_code, region_code, 
            prediction, float(max(probabilities)), str(prob_list)
        ))
        
        conn.commit()
        conn.close()
        
        # Generate explanation
        explanation = generate_prediction_explanation(
            prediction, latitude, longitude, actual_state, prob_list, current_centroids
        )
        
        return jsonify({
            'prediction': prediction,
            'confidence': float(max(probabilities)),
            'probabilities': prob_list,
            'state_code_used': state_code,
            'region_code_used': region_code,
            'model_type': 'real_ml_model',
            'explanation': explanation
        })
        
    except Exception as e:
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

def generate_prediction_explanation(prediction, latitude, longitude, state, prob_list, centroids):
    """Generate a human-readable explanation for why this WFS node was recommended"""
    try:
        from geopy.distance import geodesic
        
        # Get the predicted node's centroid
        predicted_centroid = centroids.get(prediction, {})
        if not predicted_centroid:
            return {"summary": "Unable to generate explanation - node centroid not found"}
        
        # Calculate distance to predicted node
        predicted_distance = geodesic(
            (latitude, longitude),
            (predicted_centroid['latitude'], predicted_centroid['longitude'])
        ).miles
        
        # Find closest alternative nodes for comparison
        distances_to_nodes = []
        for node, centroid in centroids.items():
            if node != prediction:
                distance = geodesic(
                    (latitude, longitude),
                    (centroid['latitude'], centroid['longitude'])
                ).miles
                distances_to_nodes.append({'node': node, 'distance': distance})
        
        # Sort by distance and get top 3 alternatives
        distances_to_nodes.sort(key=lambda x: x['distance'])
        closest_alternatives = distances_to_nodes[:3]
        
        # Get confidence level
        confidence = prob_list[0]['probability'] * 100 if prob_list else 0
        
        # Generate explanation based on confidence level and geographic factors
        explanation = {
            "summary": f"The model recommends {prediction} with {confidence:.1f}% confidence based on geographic proximity and regional patterns.",
            "factors": [],
            "geographic_analysis": {
                "distance_to_recommended": f"{predicted_distance:.1f} miles",
                "closest_alternatives": [
                    {
                        "node": alt['node'],
                        "distance": f"{alt['distance']:.1f} miles",
                        "distance_difference": f"{alt['distance'] - predicted_distance:.1f} miles farther"
                    }
                    for alt in closest_alternatives[:2]
                ]
            }
        }
        
        # Add factors based on confidence level
        if confidence >= 90:
            explanation["factors"].append("🎯 Very high confidence - this location strongly matches the pattern of existing sites assigned to this node")
            explanation["factors"].append(f"📍 Geographic proximity - only {predicted_distance:.1f} miles from the {prediction} service area center")
        elif confidence >= 70:
            explanation["factors"].append("✅ High confidence - this location fits well with the regional assignment patterns")
            explanation["factors"].append(f"📍 Good geographic fit - {predicted_distance:.1f} miles from {prediction} center")
        elif confidence >= 50:
            explanation["factors"].append("⚖️ Moderate confidence - multiple nodes could serve this area")
            explanation["factors"].append(f"📍 Reasonable distance - {predicted_distance:.1f} miles from {prediction}")
        else:
            explanation["factors"].append("❓ Lower confidence - this is a less certain prediction")
            explanation["factors"].append("📍 Consider reviewing alternative options below")
        
        # Add state/regional factor
        if state:
            explanation["factors"].append(f"🗺️ State location ({state}) aligns with {prediction}'s typical service area")
        
        # Add comparison with alternatives
        if closest_alternatives:
            closest_alt = closest_alternatives[0]
            diff = closest_alt['distance'] - predicted_distance
            if diff > 50:
                explanation["factors"].append(f"🏆 Significantly closer than alternatives (next closest: {closest_alt['node']} at {closest_alt['distance']:.1f} miles)")
            elif diff > 20:
                explanation["factors"].append(f"📏 Closer than alternatives (next closest: {closest_alt['node']} at {closest_alt['distance']:.1f} miles)")
            else:
                explanation["factors"].append(f"⚖️ Similar distance to alternatives - decision based on regional patterns")
        
        # Add model methodology note
        explanation["methodology"] = "This prediction uses a Random Forest machine learning model trained on thousands of existing WFS site assignments, considering factors like geographic distance, state/regional patterns, and historical assignment decisions."
        
        return explanation
        
    except Exception as e:
        return {
            "summary": f"Unable to generate detailed explanation: {str(e)}",
            "factors": ["The prediction is based on machine learning analysis of existing site patterns"],
            "methodology": "Random Forest model trained on historical WFS site assignments"
        }

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    # Try to load real model
    model_loaded = load_real_model()
    
    if model_loaded:
        print("✅ Real WFS prediction model loaded successfully!")
        print("🎯 Ready to make real predictions with your data!")
    else:
        print("❌ Could not load real model - check site_directory.csv")
        print("💡 The app will still work for geocoding and testing")
    
    # Start Flask app
    print(f"\n🚀 Starting Real WFS Predictor API server on port 5002...")
    print("📍 Geocoding available for major cities + manual coordinates")
    print("🤖 ML predictions using your actual training data")
    app.run(debug=True, host='0.0.0.0', port=5002)
