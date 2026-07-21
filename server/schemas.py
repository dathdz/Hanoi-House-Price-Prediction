from pydantic import BaseModel, Field

class HousePredictionInput(BaseModel):
    district: int = Field(..., description="District", ge=0, le=25)
    type_of_housing: int = Field(..., description="0 = Nhà biệt thự, 1 = Nhà mặt phố, mặt tiền,2 =  Nhà ngõ, hẻm, 3 = Nhà phố liền kề", ge=0, le=3)
    legal_paper: int = Field(..., description="0 = Giấy tờ khác, 1 = Đang chờ sổ, 2 = Đã có sổ", ge=0, le=2)
    num_floors: int = Field(..., description="Number of floors", ge=3, le=6)
    num_bed_rooms: int = Field(..., description="Number of bedrooms", ge=2, le=5)
    squared_meter_area: float = Field(..., description="Area by squared meter", ge=8, le=75.5)

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "district": 22,
                "type_of_housing": 2,
                "legal_paper": 2,
                "num_floors": 4,
                "num_bed_rooms": 3,
                "squared_meter_area": 50
            }
        }

class HousePredictionResponse(BaseModel):
    prediction:float = Field(..., description="House price per square meter prediction")
    label: str = Field(..., description="Predicted price per m²")