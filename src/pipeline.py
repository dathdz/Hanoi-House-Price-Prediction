import os
from sklearn.model_selection import train_test_split
from src.preprocess import load_data, split_features_target, process_features
from src.train import train_model, evaluate_model, save_artifacts

def run_training_pipeline():
    DATA_PATH = 'data/processed/cleaned_dataset.csv'
    MODEL_OUTPUT = 'models/house_model.pkl'
    SCALER_X_OUTPUT = 'models/scaler_X.pkl'
    SCALER_y_OUTPUT = 'models/scaler_y.pkl'

    os.makedirs('model', exist_ok=True)

    BEST_PARAMS = {
        'n_estimators': 400, 
        'min_samples_split': 10, 
        'min_samples_leaf': 2, 
        'max_features': 'sqrt', 
        'max_depth': 60, 
        'bootstrap': True
    }

    # Load data
    df = load_data(DATA_PATH)
    X, y = split_features_target(df, target_col="price_in_million_per_square_meter")
    
    # Preprocess
    X_array, y_array, scaler_X, scaler_y = process_features(X, y, ['num_floors', 'num_bed_rooms', 'squared_meter_area'])

    # Train test split
    X_train, X_test, y_train, y_test = train_test_split(X_array, y_array, test_size=0.2, random_state=42)

    # Train model
    model = train_model(X_train, y_train, BEST_PARAMS)
    evaluate_model(model, X_test, y_test)

    # Save artifacts
    save_artifacts(model, scaler_X, scaler_y, MODEL_OUTPUT, SCALER_X_OUTPUT, SCALER_y_OUTPUT)

    print("Run pipeline successfully")

if __name__ == "__main__":
    run_training_pipeline()

# To excecute this file, run the following command
# python -m src.pipeline