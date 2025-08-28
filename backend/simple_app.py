#!/usr/bin/env python3
"""
Simplified Flask API backend for WFS Node Predictor
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import sys
from datetime import datetime

# Add parent directory to path to import wfs_predictor
sys.path.append(os.path.join(os.path.dirname(__file__), '..', '..'))

app = Flask(__name__)
CORS(app)

# Global variables
current_model = None
current_centroids = None
current_feature_cols = None
state_mapping = {}
region_mapping = {}

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/geocode', methods=['POST'])
def geocode_address():
    """Simple geocoding with hardcoded locations"""
    try:
        data = request.get_json()
        address = data.get('address', '').lower()
        
        # Hardcoded locations for testing
        locations = {
            'new york': {'lat': 40.7128, 'lng': -74.0060},
            'los angeles': {'lat': 34.0522, 'lng': -118.2437},
            'chicago': {'lat': 41.8781, 'lng': -87.6298},
            'houston': {'lat': 29.7604, 'lng': -95.3698},
            'seattle': {'lat': 47.6062, 'lng': -122.3321},
        }
        
        for city, coords in locations.items():
            if city in address:
                return jsonify({
                    'latitude': coords['lat'],
                    'longitude': coords['lng'],
                    'formatted_address': f"{city.title()}, USA"
                })
        
        return jsonify({'error': 'Address not found. Try: New York, Los Angeles, Chicago, Houston, or Seattle'}), 404
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/predict-from-address', methods=['POST'])
def predict_from_address():
    """Make a prediction using address information"""
    try:
        data = request.get_json()
        
        latitude = float(data.get('latitude', 0))
        longitude = float(data.get('longitude', 0))
        state = data.get('state', 'NY')
        
        # Mock prediction for testing
        mock_nodes = ['Node_A', 'Node_B', 'Node_C']
        
        # Simple logic based on coordinates
        if latitude > 40:  # Northern states
            prediction = 'Node_A'
            confidence = 0.85
        elif latitude > 35:  # Middle states
            prediction = 'Node_B' 
            confidence = 0.78
        else:  # Southern states
            prediction = 'Node_C'
            confidence = 0.82
            
        probabilities = [
            {'node': prediction, 'probability': confidence},
            {'node': mock_nodes[1] if prediction != mock_nodes[1] else mock_nodes[0], 'probability': 0.15},
            {'node': mock_nodes[2] if prediction != mock_nodes[2] else mock_nodes[0], 'probability': 0.05}
        ]
        
        return jsonify({
            'prediction': prediction,
            'confidence': confidence,
            'probabilities': probabilities,
            'state_code_used': 0,
            'region_code_used': 0
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting simplified WFS Predictor API server...")
    print("Available test cities: New York, Los Angeles, Chicago, Houston, Seattle")
    app.run(debug=True, host='0.0.0.0', port=5001)
