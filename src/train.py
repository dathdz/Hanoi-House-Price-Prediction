import pickle
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import r2_score, mean_absolute_error

def train_model(X_train, y_train, hyperparameters: dict) -> RandomForestRegressor:
    model = RandomForestRegressor(**hyperparameters)

    # y_train is likely a 2D array of shape (N, 1) due to scaling.
    # .ravel() flattens it to (N,) to avoid a DataConversionWarning.
    model.fit(X_train, y_train.ravel()) 
    return model

# Update evaluation for continuous numbers
def evaluate_model(model, X_test, y_test):
    y_pred = model.predict(X_test)
    
    # Calculate regression metrics
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)

    print(f"R² Score: {r2:.4f} (Closer to 1.0 is better)")
    print(f"Mean Absolute Error (Scaled): {mae:.4f}")

    return r2

def save_artifacts(model, scaler_X, scaler_y, model_path: str, scaler_X_path: str, scaler_y_path: str):
    pickle.dump(model, open(model_path, 'wb'))
    pickle.dump(scaler_X, open(scaler_X_path, 'wb'))
    pickle.dump(scaler_y, open(scaler_y_path, 'wb'))

    print("Saved model at:", model_path)
    print("Saved scaler_X at:", scaler_X_path)
    print("Saved scaler_y at:", scaler_y_path)