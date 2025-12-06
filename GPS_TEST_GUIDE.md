# 🛰️ GPS Test Component - Hướng dẫn sử dụng

## Tổng quan

Component này giúp bạn **test và phân biệt GPS thật vs GPS giả** (Fake GPS) trên thiết bị. Component sẽ hiển thị chi tiết thông tin GPS và tự động phát hiện các dấu hiệu của GPS giả mạo.

## Tính năng chính

### 1. ✅ Tracking GPS Real-time
- Theo dõi vị trí liên tục
- Hiển thị tọa độ chính xác (latitude, longitude)
- Độ chính xác (accuracy), độ cao (altitude)
- Tốc độ (speed), hướng di chuyển (heading)

### 2. 🔍 Fake GPS Detection
Component tự động phát hiện GPS giả dựa trên:

#### Các chỉ số phát hiện:
- **Accuracy quá hoàn hảo**: GPS giả thường cho accuracy = 0-5m, GPS thật thường 10-50m
- **Timestamp không khớp**: GPS giả có thể có độ trễ lớn so với thời gian thực
- **Tốc độ bất thường**: Phát hiện "teleportation" - nhảy vị trí quá nhanh (>500 km/h)
- **Dữ liệu không nhất quán**: Altitude null nhưng altitudeAccuracy có giá trị
- **Mocked flag**: Một số Android devices báo trực tiếp GPS đang bị mock
- **Speed = 0 nhưng heading ≠ 0**: Vật lý không hợp lý

#### Mức độ nghi ngờ:
- 🟢 **LOW (Màu xanh)**: GPS có vẻ an toàn
- 🟡 **MEDIUM (Màu vàng)**: Có một số dấu hiệu nghi ngờ
- 🔴 **HIGH (Màu đỏ)**: Rất khả nghi, có thể là GPS giả

### 3. 📊 Lịch sử vị trí
- Lưu 10 vị trí gần nhất
- Tính khoảng cách di chuyển giữa các điểm
- Hiển thị mức độ nghi ngờ cho từng điểm

### 4. 🗺️ Tích hợp Google Maps
- Link trực tiếp đến Google Maps với tọa độ hiện tại

## Cách sử dụng

### Bước 1: Truy cập component
Vào menu và chọn **"GPS Test"** hoặc truy cập `/gps-test`

### Bước 2: Test GPS thật
1. Nhấn nút **"▶️ Bắt đầu Tracking"**
2. Cho phép trình duyệt truy cập vị trí
3. Quan sát thông tin GPS hiển thị
4. Chú ý các chỉ số:
   - Accuracy thường 10-50m (trong nhà có thể 50-100m)
   - Timestamp khớp với thời gian thực
   - Detection level: LOW hoặc MEDIUM

### Bước 3: Test GPS giả

#### Cài đặt Fake GPS app:
**Android:**
1. Tìm "Fake GPS" trên Google Play Store
2. Một số app phổ biến:
   - Fake GPS Location - GPS JoyStick
   - Fake GPS Location by Lexa
   - GPS Emulator

**iOS:**
- Yêu cầu jailbreak
- iTools hoặc 3uTools (kết nối máy tính)

#### Bật Developer Mode (Android):
1. Vào **Settings** → **About Phone**
2. Tap **Build Number** 7 lần
3. Vào **Settings** → **Developer Options**
4. Bật **"Allow mock locations"**
5. Chọn Fake GPS app làm mock location app

#### Test:
1. Mở Fake GPS app, chọn vị trí giả (VD: Paris, Tokyo, New York)
2. Bật Fake GPS
3. Quay lại browser, refresh page GPS Test
4. Nhấn **"▶️ Bắt đầu Tracking"**
5. Quan sát:
   - ⚠️ Accuracy rất thấp (0-5m)
   - 🚨 Detection level: MEDIUM hoặc HIGH
   - ❌ Các cảnh báo màu đỏ xuất hiện
   - 🔴 "Hệ thống phát hiện GPS đang bị giả mạo!"

### Bước 4: So sánh kết quả

| Chỉ số | GPS Thật | GPS Giả |
|--------|----------|---------|
| Accuracy | 10-100m | 0-5m (quá hoàn hảo) |
| Timestamp | Khớp thời gian thực | Có thể chênh lệch |
| Detection Level | 🟢 LOW | 🔴 HIGH |
| Speed | Hợp lý (<50 km/h nếu đi bộ) | Có thể teleport (>500 km/h) |
| Data consistency | Nhất quán | Bất thường |

## Technical Details

### API sử dụng
```javascript
navigator.geolocation.getCurrentPosition()
navigator.geolocation.watchPosition()
```

### Thuật toán phát hiện
1. **Check mocked flag**: `position.coords.isMocked`
2. **Accuracy analysis**: So sánh với ngưỡng thực tế
3. **Timestamp validation**: Kiểm tra độ trễ
4. **Speed calculation**: Haversine formula tính khoảng cách
5. **Consistency check**: Kiểm tra tính nhất quán của dữ liệu

### Haversine Formula
Tính khoảng cách giữa 2 tọa độ GPS:
```javascript
const R = 6371e3; // Earth radius in meters
const φ1 = (lat1 * Math.PI) / 180;
const φ2 = (lat2 * Math.PI) / 180;
const Δφ = ((lat2 - lat1) * Math.PI) / 180;
const Δλ = ((lon2 - lon1) * Math.PI) / 180;

const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
const distance = R * c; // meters
```

## Lưu ý quan trọng

### ⚠️ Giới hạn
1. **Fake GPS cao cấp**: Một số app Fake GPS nâng cao có thể bypass một số detection methods
2. **GPS trong nhà**: Accuracy thấp (50-100m) là bình thường, không phải GPS giả
3. **Browser permissions**: Phải cho phép trình duyệt truy cập vị trí
4. **HTTPS required**: Geolocation API chỉ hoạt động trên HTTPS (hoặc localhost)

### 🔒 Privacy
- Tất cả dữ liệu GPS chỉ được xử lý trên client-side
- Không có dữ liệu nào được gửi lên server
- Dữ liệu chỉ lưu trong memory, sẽ mất khi refresh page

### 📱 Thiết bị hỗ trợ
- ✅ Android phones/tablets
- ✅ iPhone/iPad (iOS Safari)
- ✅ Desktop với GPS module
- ⚠️ Desktop không có GPS sẽ dùng WiFi/IP-based location (độ chính xác thấp)

## Troubleshooting

### Vấn đề: "Geolocation is not supported"
**Giải pháp**: 
- Kiểm tra browser có hỗ trợ Geolocation API không
- Đảm bảo đang dùng HTTPS hoặc localhost

### Vấn đề: "User denied Geolocation"
**Giải pháp**:
- Vào Settings browser → Site Settings → Location
- Cho phép truy cập location cho website

### Vấn đề: Accuracy luôn rất thấp
**Giải pháp**:
- Bật GPS trên thiết bị
- Ra ngoài trời để tín hiệu GPS tốt hơn
- Đợi vài phút để GPS lock

### Vấn đề: GPS không update
**Giải pháp**:
- Nhấn "Dừng Tracking" rồi "Bắt đầu Tracking" lại
- Refresh page
- Kiểm tra không có app khác đang chiếm dụng GPS

## Demo Video (Suggested)

Bạn có thể record video demo:
1. **Part 1**: GPS thật → Show accuracy 20-50m, detection LOW
2. **Part 2**: Bật Fake GPS → Set location Paris
3. **Part 3**: GPS Test phát hiện → Show accuracy 0m, detection HIGH, warnings

## Use Cases

### 1. Phát triển Location-based Apps
Test ứng dụng có check GPS giả không (VD: Grab, Gojek, Pokemon GO)

### 2. Security Testing
Kiểm tra hệ thống chấm công, check-in có bị bypass không

### 3. Education
Học cách GPS hoạt động và cách phát hiện fraud

### 4. Gaming
Test anti-cheat trong game location-based

## Source Code Structure

```
src/
├── components/
│   └── GPSTestComponent.jsx    # Main component
├── styles/
│   └── GPSTestComponent.css    # Styling
└── pages/
    └── GPSTestPage.jsx          # Page wrapper
```

## Contributing

Bạn có thể improve detection algorithms bằng cách:
1. Thêm nhiều heuristics hơn
2. Machine Learning để phát hiện patterns
3. Tích hợp với backend để cross-reference với IP location
4. Kiểm tra device sensors (accelerometer, gyroscope)

## Kết luận

Component này giúp bạn:
- ✅ Hiểu cách GPS hoạt động
- ✅ Phân biệt GPS thật vs giả
- ✅ Phát triển location-based features an toàn
- ✅ Test security của ứng dụng

---

**Developed by**: ttvKieran
**Version**: 1.0.0
**Last Updated**: December 6, 2025
