from fastapi.testclient import TestClient
import pytest
import os
from server.main import app

client = TestClient(app)

# # Check endpoint health
def test_health_check():
    response = client.get("/server/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

# Check endpoint prediction with valid input data
def test_predict_house_prediction_success():
    if not os.path.exists("models/house_model.pkl"):
        pytest.skip("No model file loaded, skip test inference")

    payload = {
        "district": 22,
        "type_of_housing": 2,
        "legal_paper": 2,
        "num_floors": 4,
        "num_bed_rooms": 3,
        "squared_meter_area": 50
    }
    
    with TestClient(app) as con_client:
        response = con_client.post("/server/predict", json=payload)
    assert response.status_code == 200
    
    json_data = response.json()
    assert "prediction" in json_data
    assert "label" in json_data

# Check API Validation with wrong input data
def test_predict_house_prediction_validation_error():
    invalid_payload = {
        "district": 22,
        "type_of_housing": 2,
        "legal_paper": 2,
        "num_floors": 4,
        "num_bed_rooms": 3,
    }
    response = client.post("/server/predict", json=invalid_payload)
    assert response.status_code == 422  # Unprocessable Entity status code of FastAPI