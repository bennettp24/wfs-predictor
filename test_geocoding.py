import requests
import json

# Test the geocoding endpoint
try:
    response = requests.post('http://localhost:5002/api/geocode-single', 
                           json={'address': '2523 wessex lane chattanooga tn 37421'},
                           timeout=30)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
