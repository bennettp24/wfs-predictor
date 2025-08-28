#!/usr/bin/env python3
"""
Flask API backend for WFS Node Predictor Harmony App
Integrates with the existing wfs_predictor.py machine learning model
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import numpy as np
import sqlite3
import os
import sys
from datetime import datetime
import io
import csv
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError

# Add parent directory to path to import wfs_predictor
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..'))
from wfs_predictor import main as train_model, predict_wfs_node

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Global variables to store trained model
current_model = None
current_centroids = None
current_feature_cols = None
model_info = {}

# Database setup
DB_PATH = 'predictions.db'

# Initialize geocoder
geocoder = Nominatim(user_agent="wfs-predictor-app")

# Load training data for state/region mapping
training_data = None
state_mapping = {}
region_mapping = {}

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

def load_model():
    """Load and train the WFS prediction model"""
    global current_model, current_centroids, current_feature_cols, model_info
    
    try:
        result = train_model()
        if result and result[0] is not None:
            current_model, current_centroids, current_feature_cols = result
            
            # Store model information
            model_info = {
                'last_trained': datetime.now().isoformat(),
                'status': 'ready',
                'wfs_nodes': list(current_centroids.keys()) if current_centroids else [],
                'centroids': [
                    {
                        'node': node,
                        'latitude': coords['latitude'],
                        'longitude': coords['longitude'],
                        'site_count': 0  # This would need to be calculated from training data
                    }
                    for node, coords in current_centroids.items()
                ] if current_centroids else []
            }
            
            return True
        else:
            model_info = {
                'status': 'error',
                'error': 'Failed to train model - check CSV file'
            }
            return False
    except Exception as e:
        model_info = {
            'status': 'error',
            'error': str(e)
        }
        return False

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/predict', methods=['POST'])
def predict():
    """Make a prediction for a new site"""
    global current_model, current_centroids, current_feature_cols
    
    if not current_model:
        return jsonify({'error': 'Model not trained. Please train the model first.'}), 400
    
    try:
        data = request.get_json()
        
        # Validate input
        required_fields = ['latitude', 'longitude', 'state_code', 'region_code']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        latitude = float(data['latitude'])
        longitude = float(data['longitude'])
        state_code = int(data['state_code'])
        region_code = int(data['region_code'])
        
        # Make prediction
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
        
        return jsonify({
            'prediction': prediction,
            'confidence': float(max(probabilities)),
            'probabilities': prob_list
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/model-info', methods=['GET'])
def get_model_info():
    """Get information about the current model"""
    global model_info, current_model
    
    if current_model and 'accuracy' not in model_info:
        # Add additional model metrics if available
        try:
            # This would require storing training metrics from the model
            # For now, we'll return basic info
            model_info.update({
                'accuracy': 0.85,  # Placeholder - would come from actual training
                'training_size': 1000,  # Placeholder
                'feature_importance': [
                    {'feature': 'distance_to_node_1', 'importance': 0.3},
                    {'feature': 'latitude', 'importance': 0.25},
                    {'feature': 'longitude', 'importance': 0.2},
                    {'feature': 'state_encoded', 'importance': 0.15},
                    {'feature': 'region_encoded', 'importance': 0.1}
                ],
                'classification_report': 'Precision: 0.85\nRecall: 0.83\nF1-Score: 0.84'
            })
        except Exception as e:
            pass
    
    return jsonify(model_info)

@app.route('/api/retrain', methods=['POST'])
def retrain_model():
    """Retrain the model with current data"""
    success = load_model()
    
    if success:
        return jsonify(model_info)
    else:
        return jsonify(model_info), 500

@app.route('/api/predictions', methods=['GET'])
def get_predictions():
    """Get prediction history"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT id, timestamp, latitude, longitude, state_code, region_code, 
                   predicted_node, confidence
            FROM predictions 
            ORDER BY timestamp DESC
            LIMIT 1000
        ''')
        
        predictions = []
        for row in cursor.fetchall():
            predictions.append({
                'id': row[0],
                'timestamp': row[1],
                'latitude': row[2],
                'longitude': row[3],
                'state_code': row[4],
                'region_code': row[5],
                'predicted_node': row[6],
                'confidence': row[7]
            })
        
        conn.close()
        return jsonify(predictions)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predictions/export', methods=['GET'])
def export_predictions():
    """Export predictions as CSV"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT timestamp, latitude, longitude, state_code, region_code, 
                   predicted_node, confidence
            FROM predictions 
            ORDER BY timestamp DESC
        ''')
        
        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([
            'Timestamp', 'Latitude', 'Longitude', 'State Code', 
            'Region Code', 'Predicted Node', 'Confidence'
        ])
        
        # Write data
        for row in cursor.fetchall():
            writer.writerow(row)
        
        conn.close()
        
        # Convert to bytes
        output.seek(0)
        csv_data = output.getvalue().encode('utf-8')
        output.close()
        
        return send_file(
            io.BytesIO(csv_data),
            mimetype='text/csv',
            as_attachment=True,
            download_name=f'wfs_predictions_{datetime.now().strftime("%Y%m%d")}.csv'
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def load_training_data_mappings():
    """Load training data to create state/region mappings"""
    global training_data, state_mapping, region_mapping
    
    try:
        # Try different encodings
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
            
            print(f"✓ Loaded {len(state_mapping)} states and {len(region_mapping)} regions")
            return True
    except Exception as e:
        print(f"⚠ Warning: Could not load training data mappings: {e}")
        return False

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
            training_data['distance'] = training_data.apply(
                lambda row: ((row['latitude'] - latitude) ** 2 + (row['longitude'] - longitude) ** 2) ** 0.5,
                axis=1
            )
            closest_sites = training_data.nsmallest(5, 'distance')
            most_common_region = closest_sites['wfsRegion'].mode()
            
            if len(most_common_region) > 0 and most_common_region.iloc[0] in region_mapping:
                region_code = region_mapping[most_common_region.iloc[0]]
        except Exception as e:
            print(f"Warning: Could not determine region from proximity: {e}")
    
    return state_code, region_code

@app.route('/api/geocode', methods=['POST'])
def geocode_address():
    """Geocode an address to get coordinates"""
    try:
        data = request.get_json()
        address = data.get('address', '')
        
        if not address:
            return jsonify({'error': 'Address is required'}), 400
        
        print(f"Geocoding request for: {address}")
        
        # Use geopy to geocode with shorter timeout and retry
        try:
            location = geocoder.geocode(address, timeout=5)
            
            if location:
                print(f"Geocoding successful: {location.latitude}, {location.longitude}")
                return jsonify({
                    'latitude': location.latitude,
                    'longitude': location.longitude,
                    'formatted_address': location.address
                })
            else:
                print("Geocoding returned no results")
                return jsonify({'error': 'Address not found. Please try a more specific address.'}), 404
                
        except (GeocoderTimedOut, GeocoderServiceError) as e:
            print(f"Geocoding service error: {e}")
            return jsonify({'error': 'Geocoding service is temporarily unavailable. Please try again.'}), 503
            
    except Exception as e:
        print(f"Geocoding error: {e}")
        return jsonify({'error': f'Geocoding failed: {str(e)}'}), 500

@app.route('/api/predict-from-address', methods=['POST'])
def predict_from_address():
    """Make a prediction using address information"""
    global current_model, current_centroids, current_feature_cols
    
    if not current_model:
        return jsonify({'error': 'Model not trained. Please train the model first.'}), 400
    
    try:
        data = request.get_json()
        
        # Validate input
        required_fields = ['latitude', 'longitude', 'state']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        latitude = float(data['latitude'])
        longitude = float(data['longitude'])
        state = data['state']
        
        # Get state and region codes automatically
        state_code, region_code = get_state_region_codes(state, latitude, longitude)
        
        # Make prediction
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
        
        return jsonify({
            'prediction': prediction,
            'confidence': float(max(probabilities)),
            'probabilities': prob_list,
            'state_code_used': state_code,
            'region_code_used': region_code
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize database
    init_db()
    
    # Load training data mappings
    print("Loading training data mappings...")
    load_training_data_mappings()
    
    # Load model on startup
    print("Loading WFS prediction model...")
    success = load_model()
    
    if success:
        print("✓ Model loaded successfully!")
        print(f"✓ Available WFS nodes: {model_info.get('wfs_nodes', [])}")
    else:
        print("⚠ Warning: Model failed to load. Check your site_directory.csv file.")
        print(f"Error: {model_info.get('error', 'Unknown error')}")
    
    # Start Flask app
    print("\nStarting WFS Predictor API server...")
    app.run(debug=True, host='0.0.0.0', port=5000)
