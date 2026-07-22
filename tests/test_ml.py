import pytest
import pandas as pd
import numpy as np
from src.preprocess import split_features_target, process_features

def test_split_features_target():
    # Create mock data
    mock_data = pd.DataFrame({
        'num_floors': [4, 5],
        'num_bed_rooms': [3, 4],
        'target': [70, 80]
    })

    X, y = split_features_target(mock_data, target_col='target')
    
    assert X.shape == (2, 2)
    assert 'target' not in X.columns
    assert len(y) == 2

def test_process_features():
    # Create mock data
    X_train = pd.DataFrame({'num_floors': [3, 4, 5], 'num_bed_rooms': [2, 3, 4]})
    X_test = pd.DataFrame({'num_floors': [4], 'num_bed_rooms': [4]})
    
    X_array, y_array, scaler_X, scaler_y = process_features(X_train, X_test, ['num_floors', 'num_bed_rooms'])
    
    # Check data after scaling
    assert scaler_X is not None
    assert scaler_y is not None
    # Value after scaling should near 0
    assert np.isclose(X_array[:, 0].mean(), 0.0, atol=1e-7)