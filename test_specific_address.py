import requests
import json

# Test the specific address that's not working
base_url = "http://localhost:5002"
test_address = "5663 3rd Army Rd SE Acworth, GA 30101"

print(f"Testing address: {test_address}")

try:
    # Test geocoding
    response = requests.post(f"{base_url}/api/geocode-single", 
                           json={"address": test_address})
    print(f"Geocoding response status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Geocoded successfully:")
        print(f"  Latitude: {data['latitude']}")
        print(f"  Longitude: {data['longitude']}")
        print(f"  Formatted address: {data.get('formatted_address', 'N/A')}")
        
        if 'parsed_components' in data:
            print(f"  Parsed components: {data['parsed_components']}")
        
        # Test prediction
        pred_response = requests.post(f"{base_url}/api/predict-from-address", 
                                    json={
                                        "latitude": data['latitude'],
                                        "longitude": data['longitude'],
                                        "state": "GA"
                                    })
        print(f"\nPrediction response status: {pred_response.status_code}")
        if pred_response.status_code == 200:
            pred_data = pred_response.json()
            print(f"✓ Predicted WFS Node: {pred_data['prediction']} ({pred_data['confidence']*100:.1f}% confidence)")
            print("✓ Address works with backend!")
        else:
            print(f"✗ Prediction failed: {pred_response.text}")
    else:
        print(f"✗ Geocoding failed: {response.text}")
        
except Exception as e:
    print(f"✗ Test failed: {e}")
