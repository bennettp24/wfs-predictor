import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from geopy.distance import geodesic
import matplotlib.pyplot as plt
import seaborn as sns

def load_and_clean_data(csv_path):
    """Load and preprocess the site directory data"""
    print("Loading data...")
    # Try different encodings to handle various file formats
    encodings = ['utf-8', 'latin-1', 'cp1252', 'iso-8859-1']
    df = None
    
    for encoding in encodings:
        try:
            df = pd.read_csv(csv_path, encoding=encoding)
            print(f"Successfully loaded with {encoding} encoding")
            break
        except UnicodeDecodeError:
            continue
    
    if df is None:
        raise ValueError("Could not read CSV file with any supported encoding")
    
    # Clean and prepare features
    print(f"Original data shape: {df.shape}")
    df = df.dropna(subset=['latitude', 'longitude', 'wfsNode'])
    df['latitude'] = pd.to_numeric(df['latitude'], errors='coerce')
    df['longitude'] = pd.to_numeric(df['longitude'], errors='coerce')
    
    print(f"Clean data shape: {df.shape}")
    print(f"WFS Nodes found: {df['wfsNode'].unique()}")
    
    return df

def create_geographic_features(df):
    """Create features based on geographic relationships"""
    print("Creating geographic features...")
    
    # Calculate WFS Node centroids from existing data
    node_centroids = df.groupby('wfsNode')[['latitude', 'longitude']].mean().to_dict('index')
    
    print("WFS Node Centroids:")
    for node, coords in node_centroids.items():
        print(f"  {node}: ({coords['latitude']:.3f}, {coords['longitude']:.3f})")
    
    # Create all distance columns at once using pd.concat to avoid fragmentation
    distance_columns = {}
    
    for node, coords in node_centroids.items():
        # Calculate distances for all rows at once
        distances = df.apply(
            lambda row: geodesic(
                (row['latitude'], row['longitude']), 
                (coords['latitude'], coords['longitude'])
            ).miles, axis=1
        )
        distance_columns[f'dist_to_{node}'] = distances
    
    # Create DataFrame from distance columns and concatenate with original
    if distance_columns:
        distance_df = pd.DataFrame(distance_columns, index=df.index)
        df = pd.concat([df, distance_df], axis=1)
    
    # State/Region encoding
    df['state_encoded'] = pd.Categorical(df['stateProvincePrefecture']).codes
    df['region_encoded'] = pd.Categorical(df['wfsRegion']).codes
    
    return df, node_centroids

def train_wfs_predictor(df):
    """Train the WFS Node prediction model"""
    print("Training model...")
    
    # Select features
    feature_cols = [col for col in df.columns if col.startswith('dist_to_')] + \
                   ['latitude', 'longitude', 'state_encoded', 'region_encoded']
    
    print(f"Using {len(feature_cols)} features")
    
    X = df[feature_cols]
    y = df['wfsNode']
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Train model
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nModel Accuracy: {accuracy:.3f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Feature importance
    feature_importance = pd.DataFrame({
        'feature': feature_cols,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    return model, feature_importance, X.columns

def predict_wfs_node(model, node_centroids, feature_columns, latitude, longitude, state_code, region_code):
    """Predict WFS Node for a new site"""
    
    # Calculate distances to all node centroids
    distances = []
    for node in sorted(node_centroids.keys()):  # Keep consistent order
        coords = node_centroids[node]
        dist = geodesic(
            (latitude, longitude), 
            (coords['latitude'], coords['longitude'])
        ).miles
        distances.append(dist)
    
    # Create feature vector in same order as training
    features = distances + [latitude, longitude, state_code, region_code]
    features_array = np.array(features).reshape(1, -1)
    
    # Predict
    prediction = model.predict(features_array)[0]
    probabilities = model.predict_proba(features_array)[0]
    
    return prediction, probabilities

def main():
    # CHANGE THIS PATH to your CSV file location
    csv_file = "site_directory.csv"  # Put your CSV file in the same folder
    
    try:
        # Load your data
        df = load_and_clean_data(csv_file)
        
        # Create features
        df_features, centroids = create_geographic_features(df)
        
        # Train model
        model, importance, feature_cols = train_wfs_predictor(df_features)
        
        # Display results
        print("\nTop 10 Most Important Features:")
        print(importance.head(10))
        
        print("\nModel ready for predictions!")
        print("You can now use predict_wfs_node() function for new sites")
        
        return model, centroids, feature_cols
        
    except FileNotFoundError:
        print(f"Error: Could not find {csv_file}")
        print("Please make sure your CSV file is in the same folder as this script")
        print("and update the csv_file variable with the correct filename")
        return None, None, None
        
    except Exception as e:
        print(f"Error: {e}")
        return None, None, None

if __name__ == "__main__":
    result = main()
    if result[0] is not None:
        model, centroids, feature_cols = result
        print("Script completed successfully!")
    else:
        print("Script failed to complete due to errors above.")
