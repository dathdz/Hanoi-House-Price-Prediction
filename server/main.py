from contextlib import asynccontextmanager
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import pickle
import numpy as np
import pandas as pd
from server.schemas import HousePredictionInput, HousePredictionResponse

model = None
scaler_X = None
scaler_y = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global model, scaler_X, scaler_y
    model_path = 'models/house_model.pkl'
    scaler_X_path = 'models/scaler_X.pkl'
    scaler_y_path = 'models/scaler_y.pkl'

    if not (os.path.exists(model_path) and os.path.exists(scaler_X_path) and os.path.exists(scaler_y_path)):
        raise FileNotFoundError("Can not find model or scaler. Please run 'python -m src.pipeline' to train model and create these files")
    print("Loading artifacts...")
    model = pickle.load(open(model_path, 'rb'))
    scaler_X = pickle.load(open(scaler_X_path, 'rb'))
    scaler_y = pickle.load(open(scaler_y_path, 'rb'))
    print("Load model successfully! API is ready")
    yield
    print("Shutting down API server")

app = FastAPI(
    title="Hanoi House Price Prediction API",
    description="Predict Hanoi house price using machine learning model",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PRICE_ADJUSTMENT_FACTOR = {
    0: 1.45,  
    1: 1.50,  
    2: 1.65,  
    3: 1.55    
}

@app.post("/server/predict", response_model=HousePredictionResponse)
def predict(payload: HousePredictionInput):
    if model is None or scaler_X is None or scaler_y is None:
        raise HTTPException(status_code=500, detail="Model not loaded on server")
    
    try:
        # Input data
        input_dict = payload.model_dump(by_alias=True)
        input_df = np.array(list(input_dict.values())).reshape(1, -1)

        # Preprocess data
        features_to_scale_indices = [3, 4, 5] # Corresponds to num_floors, num_bed_rooms, squared_meter_area
        scaled_house_features = input_df.copy()

        # Scale the numerical features (num_floors, num_bed_rooms, squared_meter_area)
        scaled_house_features[:, features_to_scale_indices] = scaler_X.transform(input_df[:, features_to_scale_indices])

        # Predict
        prediction_value = model.predict(scaled_house_features)
        prediction_value_2d = np.array(prediction_value).reshape(-1, 1)
        base_price_2020 = float(scaler_y.inverse_transform(prediction_value_2d)[0][0])

        housing_type = payload.type_of_housing
        factor = PRICE_ADJUSTMENT_FACTOR.get(housing_type, 1.55)

        actual_price_2026 = base_price_2020 * factor
        label = f"Giá dự đoán: {actual_price_2026:.2f} triệu/m²"

        return HousePredictionResponse(
            prediction=actual_price_2026,
            label=label
        )

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error while predicting: {str(e)}")

@app.get("/server/health")
def health_check():
    return {"status": "healthy", "model_loaded": model is not None}

CLIENT_DIR = "client/dist"
if os.path.isfile(os.path.join(CLIENT_DIR, "index.html")):
    app.mount("/", StaticFiles(directory=CLIENT_DIR, html=True), name="client")
