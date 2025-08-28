import requests
import json

# Test the backend API
base_url = "http://localhost:5002"

print("Testing WFS Predictor Backend API...")

# Test health endpoint
try:
    response = requests.get(f"{base_url}/api/health")
    print(f"Health check: {response.status_code}")
    if response.status_code == 200:
        print("✓ Backend is healthy")
    else:
        print("✗ Backend health check failed")
except Exception as e:
    print(f"✗ Could not connect to backend: {e}")
    exit(1)

# Test geocoding
try:
    test_address = "Torrance, CA"
    response = requests.post(f"{base_url}/api/geocode-single", 
                           json={"address": test_address})
    print(f"\nGeocoding test: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Geocoded '{test_address}' to: {data['latitude']}, {data['longitude']}")
        
        # Test prediction
        pred_response = requests.post(f"{base_url}/api/predict-from-address", 
                                    json={
                                        "latitude": data['latitude'],
                                        "longitude": data['longitude'],
                                        "state": "CA"
                                    })
        print(f"\nPrediction test: {pred_response.status_code}")
        if pred_response.status_code == 200:
            pred_data = pred_response.json()
            print(f"✓ Predicted WFS Node: {pred_data['prediction']} ({pred_data['confidence']*100:.1f}% confidence)")
            print("✓ Backend is fully functional!")
        else:
            print(f"✗ Prediction failed: {pred_response.text}")
    else:
        print(f"✗ Geocoding failed: {response.text}")
        
except Exception as e:
    print(f"✗ API test failed: {e}")
