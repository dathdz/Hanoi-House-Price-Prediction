import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

def load_data(file_path: str) -> pd.DataFrame:
    return pd.read_csv(file_path)

def split_features_target(df: pd.DataFrame, target_col: str):
    X = df.drop(columns=[target_col]).copy()
    y = df[[target_col]].copy()
    return X, y

def process_features(X, y, cols_to_scale):
    # Initialize TWO separate scalers
    scaler_X = StandardScaler()
    scaler_y = StandardScaler()
    
    X_scaled = X.copy()
    
    # Scale features and target independently
    X_scaled[cols_to_scale] = scaler_X.fit_transform(X[cols_to_scale])
    y_scaled = scaler_y.fit_transform(y)
    
    X_array = np.array(X_scaled.values).astype("float32")
    y_array = np.array(y_scaled).astype("float32")
    
    # Return both scalers so you can save them
    return X_array, y_array, scaler_X, scaler_y