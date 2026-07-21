// 1. KHAI BÁO BẢNG MAPPING (Dựa theo đúng schemas.py của bạn)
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

// 2. HÀM ĐỔ DỮ LIỆU VÀO DROPDOWN
function populateSelect(selectId, mappingData, placeholderText) {
    const selectElement = document.getElementById(selectId);
    selectElement.innerHTML = '';

    // Tạo option mặc định (Option hướng dẫn)
    const defaultOption = document.createElement('option');
    defaultOption.value = "";           // Giá trị rỗng
    defaultOption.textContent = placeholderText; // Chữ hiển thị (Ví dụ: "Chọn quận/huyện")
    defaultOption.disabled = true;      // Không cho chọn lại sau khi đã chọn quận khác
    defaultOption.selected = true;      // Mặc định chọn sẵn dòng này khi tải trang
    selectElement.appendChild(defaultOption);

    Object.keys(mappingData).forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        selectElement.appendChild(option);
    });
}

// Chạy khi tải trang
document.addEventListener('DOMContentLoaded', () => {
    populateSelect('district', DISTRICT_MAP, '-- Chọn Quận / Huyện --');
    populateSelect('house_type', HOUSE_TYPE_MAP, '-- Chọn Loại nhà --');
    populateSelect('legal', LEGAL_MAP, '-- Chọn Giấy tờ pháp lý --');
});

// 3. XỬ LÝ SỰ KIỆN KHI BẤM NÚT "DỰ ĐOÁN"
document.getElementById('prediction-form').addEventListener('submit', async function (e) {
    e.preventDefault(); 

    // Lấy giá trị raw từ giao diện (Text & Number)
    const rawDistrict = document.getElementById('district').value;
    const rawHouseType = document.getElementById('house_type').value;
    const rawLegal = document.getElementById('legal').value;
    const numFloors = parseInt(document.getElementById('num_floors').value);
    const numBedRooms = parseInt(document.getElementById('num_bed_rooms').value);
    const area = parseFloat(document.getElementById('area').value);

    // MÃ HÓA VÀ ĐỔI TÊN BIẾN KHỚP VỚI PYDANTIC SCHEMA
    const payload = {
        district: DISTRICT_MAP[rawDistrict],
        type_of_housing: HOUSE_TYPE_MAP[rawHouseType],  // Map với "house_type" của HTML
        legal_paper: LEGAL_MAP[rawLegal],               // Map với "legal" của HTML
        num_floors: numFloors,
        num_bed_rooms: numBedRooms,
        squared_meter_area: area                        // Map với "area" của HTML
    };

    console.log("Dữ liệu gửi lên server (Payload):", payload);

    // Gọi API
    await sendToModelForPrediction(payload);
});

// 4. HÀM GỌI API FASTAPI
async function sendToModelForPrediction(payload) {
    const btn = document.getElementById('btn-predict');
    const resultBox = document.getElementById('result-box');
    const predictedValueUI = document.getElementById('predicted-value');

    try {
        // Cập nhật trạng thái loading
        btn.disabled = true;
        btn.innerText = "Đang xử lý...";
        resultBox.classList.remove('hidden');
        predictedValueUI.textContent = "Đang tính toán kết quả...";

        // Gửi API (Dùng đường dẫn tương đối vì file HTML đang được host chung trên FastAPI StaticFiles)
        const response = await fetch('/server/predict', { 
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        // Xử lý nếu API ném lỗi (ví dụ 422 Validation Error từ Pydantic)
        if (!response.ok) {
            // Lỗi 422 thường trả về detail dạng array, các lỗi khác trả về string
            const errorMsg = Array.isArray(result.detail) 
                ? result.detail.map(e => `${e.loc[e.loc.length-1]}: ${e.msg}`).join(', ') 
                : result.detail;
            throw new Error(errorMsg || 'Có lỗi xảy ra từ máy chủ API.');
        }

        // Hiện kết quả thành công lấy từ trường "label" của HousePredictionResponse
        predictedValueUI.textContent = result.label; 
        resultBox.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error("Lỗi API:", error);
        predictedValueUI.textContent = `Lỗi: ${error.message}`;
        predictedValueUI.style.color = "red";
    } finally {
        // Khôi phục nút bấm
        btn.innerText = "Dự đoán";
        btn.disabled = false;
    }
}