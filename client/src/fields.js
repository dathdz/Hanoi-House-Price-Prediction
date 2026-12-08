// Option positions match the categorical values expected by the model.
export const locationFields = [
  {
    name: 'district',
    label: 'Quận / huyện',
    placeholder: 'Chọn quận / huyện',
    options: [
      'Ba Đình', 'Bắc Từ Liêm', 'Cầu Giấy', 'Hai Bà Trưng', 'Hoàn Kiếm',
      'Hoàng Mai', 'Huyện Chương Mỹ', 'Huyện Gia Lâm', 'Huyện Hoài Đức',
      'Huyện Mê Linh', 'Huyện Phúc Thọ', 'Huyện Quốc Oai', 'Huyện Sóc Sơn',
      'Huyện Thanh Oai', 'Huyện Thanh Trì', 'Huyện Thường Tín', 'Huyện Thạch Thất',
      'Huyện Đan Phượng', 'Huyện Đông Anh', 'Hà Đông', 'Long Biên', 'Nam Từ Liêm',
      'Thanh Xuân', 'Thị xã Sơn Tây', 'Tây Hồ', 'Đống Đa',
    ],
  },
  {
    name: 'type_of_housing',
    label: 'Loại nhà',
    placeholder: 'Chọn loại nhà',
    options: ['Nhà biệt thự', 'Nhà mặt phố, mặt tiền', 'Nhà ngõ, hẻm', 'Nhà phố liền kề'],
  },
  {
    name: 'legal_paper',
    label: 'Giấy tờ pháp lý',
    placeholder: 'Chọn tình trạng',
    options: ['Giấy tờ khác', 'Đang chờ sổ', 'Đã có sổ'],
  },
];

export const dimensionFields = [
  {
    name: 'squared_meter_area', label: 'Diện tích', placeholder: 'VD: 50',
    min: 8, max: 75.5, step: 'any', unit: 'm²', hint: '8–75,5 m²',
  },
  {
    name: 'num_floors', label: 'Số tầng', placeholder: 'VD: 4',
    min: 3, max: 6, step: 1, unit: 'tầng', hint: '3–6 tầng',
  },
  {
    name: 'num_bed_rooms', label: 'Số phòng ngủ', placeholder: 'VD: 3',
    min: 2, max: 5, step: 1, unit: 'phòng', hint: '2–5 phòng',
  },
];
