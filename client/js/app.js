// Mapping key to value
const DISTRICT_MAP = {
    'Ba Đình': 0, 'Bắc Từ Liêm': 1, 'Cầu Giấy': 2, 'Hai Bà Trưng': 3, 
    'Hoàn Kiếm': 4, 'Hoàng Mai': 5, 'Huyện Chương Mỹ': 6, 
    'Huyện Gia Lâm': 7, 'Huyện Hoài Đức': 8, 'Huyện Mê Linh': 9, 
    'Huyện Phúc Thọ': 10, 'Huyện Quốc Oai': 11, 'Huyện Sóc Sơn': 12, 
    'Huyện Thanh Oai': 13, 'Huyện Thanh Trì': 14, 'Huyện Thường Tín': 15, 
    'Huyện Thạch Thất': 16, 'Huyện Đan Phượng': 17, 'Huyện Đông Anh': 18, 
    'Hà Đông': 19, 'Long Biên': 20, 'Nam Từ Liêm': 21, 'Thanh Xuân': 22, 
    'Thị xã Sơn Tây': 23, 'Tây Hồ': 24, 'Đống Đa': 25
};

const HOUSE_TYPE_MAP = {
    "Nhà biệt thự": 0,
    "Nhà mặt phố, mặt tiền": 1,
    "Nhà ngõ, hẻm": 2,
    "Nhà phố liền kề": 3
};

const LEGAL_MAP = {
    "Giấy tờ khác": 0,
    "Đang chờ sổ": 1,
    "Đã có sổ": 2
};

// Fill data into dropdown
function populateSelect(selectId, mappingData, placeholderText) {
    const selectElement = document.getElementById(selectId);
    selectElement.innerHTML = '';

    // Default option
    const defaultOption = document.createElement('option');
    defaultOption.value = "";          
    defaultOption.textContent = placeholderText;
    defaultOption.disabled = true;    
    defaultOption.selected = true;
    selectElement.appendChild(defaultOption);

    Object.keys(mappingData).forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        selectElement.appendChild(option);
    });
}

// When load page
document.addEventListener('DOMContentLoaded', () => {
    populateSelect('district', DISTRICT_MAP, '-- Chọn Quận / Huyện --');
    populateSelect('house_type', HOUSE_TYPE_MAP, '-- Chọn Loại nhà --');
    populateSelect('legal', LEGAL_MAP, '-- Chọn Giấy tờ pháp lý --');
});

// When user click predict
document.getElementById('prediction-form').addEventListener('submit', async function (e) {
    e.preventDefault(); 

    // Take raw value
    const rawDistrict = document.getElementById('district').value;
    const rawHouseType = document.getElementById('house_type').value;
    const rawLegal = document.getElementById('legal').value;
    const numFloors = parseInt(document.getElementById('num_floors').value);
    const numBedRooms = parseInt(document.getElementById('num_bed_rooms').value);
    const area = parseFloat(document.getElementById('area').value);

    // Encode with the dictionaries
    const payload = {
        district: DISTRICT_MAP[rawDistrict],
        type_of_housing: HOUSE_TYPE_MAP[rawHouseType], 
        legal_paper: LEGAL_MAP[rawLegal],             
        num_floors: numFloors,
        num_bed_rooms: numBedRooms,
        squared_meter_area: area                        
    };

    console.log("Dữ liệu gửi lên server (Payload):", payload);

    // Call API
    await sendToModelForPrediction(payload);
});

// Call API function
async function sendToModelForPrediction(payload) {
    const btn = document.getElementById('btn-predict');
    const resultBox = document.getElementById('result-box');
    const predictedValueUI = document.getElementById('predicted-value');

    try {
        // Loading...
        btn.disabled = true;
        btn.innerText = "Đang xử lý...";
        resultBox.classList.remove('hidden');
        predictedValueUI.textContent = "Đang tính toán kết quả...";

        // Send API
        const response = await fetch('/server/predict', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        // Handle error
        if (!response.ok) {
            const errorMsg = Array.isArray(result.detail) 
                ? result.detail.map(e => `${e.loc[e.loc.length-1]}: ${e.msg}`).join(', ') 
                : result.detail;
            throw new Error(errorMsg || 'Có lỗi xảy ra từ máy chủ API.');
        }

        // Show result
        predictedValueUI.textContent = result.label; 
        resultBox.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error("Lỗi API:", error);
        predictedValueUI.textContent = `Lỗi: ${error.message}`;
        predictedValueUI.style.color = "red";
    } finally {
        btn.innerText = "Dự đoán";
        btn.disabled = false;
    }
}