import { useState, useEffect } from 'react';
import '../styles/GPSTestComponent.css';

const GPSTestComponent = () => {
  const [locationData, setLocationData] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [locationHistory, setLocationHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Hàm phát hiện GPS giả mạo (mock GPS detection)
  const detectFakeGPS = (position) => {
    const indicators = {
      isMocked: false,
      reasons: [],
      suspicionLevel: 'LOW' // LOW, MEDIUM, HIGH
    };

    // Kiểm tra position và coords có tồn tại không
    if (!position || !position.coords) {
      indicators.reasons.push('Invalid position data');
      return indicators;
    }

    // 1. Check if position is mocked (Android specific)
    if (position.coords.isMocked !== undefined && position.coords.isMocked === true) {
      indicators.isMocked = true;
      indicators.reasons.push('Position explicitly marked as mocked');
      indicators.suspicionLevel = 'HIGH';
    }

    // 2. Accuracy quá cao (GPS fake thường có accuracy = 0 hoặc rất thấp)
    if (position.coords.accuracy !== undefined && position.coords.accuracy < 5) {
      indicators.reasons.push(`Accuracy too perfect: ${position.coords.accuracy}m (fake GPS often shows unrealistic accuracy)`);
      indicators.suspicionLevel = indicators.suspicionLevel === 'HIGH' ? 'HIGH' : 'MEDIUM';
    }

    // 3. Altitude null nhưng altitudeAccuracy có giá trị
    if (position.coords.altitude === null && position.coords.altitudeAccuracy !== null) {
      indicators.reasons.push('Altitude is null but altitudeAccuracy exists (inconsistent)');
      indicators.suspicionLevel = 'MEDIUM';
    }

    // 4. Speed và heading bất thường
    if (position.coords.speed !== null && position.coords.speed === 0 && 
        position.coords.heading !== null && position.coords.heading !== 0) {
      indicators.reasons.push('Speed is 0 but heading is not null (impossible in real GPS)');
      indicators.suspicionLevel = 'HIGH';
    }

    // 5. Timestamp không khớp với thời gian thực
    if (position.timestamp) {
      const timeDiff = Math.abs(Date.now() - position.timestamp);
      if (timeDiff > 5000) { // Chênh lệch > 5 giây
        indicators.reasons.push(`Timestamp mismatch: ${timeDiff}ms difference`);
        indicators.suspicionLevel = 'MEDIUM';
      }
    }

    // 6. Kiểm tra tốc độ di chuyển không hợp lý
    if (locationHistory.length > 0 && position.coords.latitude && position.coords.longitude) {
      const lastPos = locationHistory[locationHistory.length - 1];
      if (lastPos && lastPos.coords && lastPos.coords.latitude && lastPos.coords.longitude) {
        const distance = calculateDistance(
          lastPos.coords.latitude,
          lastPos.coords.longitude,
          position.coords.latitude,
          position.coords.longitude
        );
        const timeDiffSec = (position.timestamp - lastPos.timestamp) / 1000;
        if (timeDiffSec > 0) {
          const speedMps = distance / timeDiffSec; // meters per second
          const speedKmh = speedMps * 3.6;

          if (speedKmh > 500) { // Nếu > 500 km/h thì rất khả nghi
            indicators.reasons.push(`Unrealistic speed: ${speedKmh.toFixed(2)} km/h (teleportation detected)`);
            indicators.suspicionLevel = 'HIGH';
            indicators.isMocked = true;
          }
        }
      }
    }

    return indicators;
  };

  // Tính khoảng cách giữa 2 tọa độ (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  };

  // Bắt đầu tracking GPS
  const startTracking = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    console.log('🚀 Starting GPS tracking...');
    setIsTracking(true);
    setIsLoading(true);
    setError(null);

    const options = {
      enableHighAccuracy: true, // Yêu cầu độ chính xác cao
      timeout: 15000, // Timeout sau 15 giây (tăng lên cho laptop)
      maximumAge: 0 // Không dùng cache
    };

    // Lấy vị trí hiện tại trước
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('✅ Got GPS position:', position);
        console.log('📊 Position coords:', position.coords);
        setIsLoading(false);
        const fakeDetection = detectFakeGPS(position);
        console.log('🔍 Fake detection:', fakeDetection);
        const enrichedPosition = {
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            altitudeAccuracy: position.coords.altitudeAccuracy,
            heading: position.coords.heading,
            speed: position.coords.speed
          },
          timestamp: position.timestamp,
          fakeDetection,
          receivedAt: new Date().toISOString()
        };
        console.log('💾 Setting locationData:', enrichedPosition);
        setLocationData(enrichedPosition);
        setLocationHistory(prev => [...prev, enrichedPosition].slice(-10)); // Giữ 10 vị trí gần nhất
      },
      (err) => {
        console.error('❌ GPS Error:', err);
        setIsLoading(false);
        let errorMessage = `Error: ${err.message}`;
        
        // Thêm gợi ý cho từng loại lỗi
        switch(err.code) {
          case 1: // PERMISSION_DENIED
            errorMessage += '\n\n💡 Bạn đã từ chối quyền truy cập vị trí. Hãy:\n- Click vào icon 🔒 bên trái URL\n- Cho phép truy cập Location\n- Refresh lại trang';
            break;
          case 2: // POSITION_UNAVAILABLE
            errorMessage += '\n\n💡 Không thể lấy vị trí. Laptop thường không có GPS:\n- Hãy bật WiFi để dùng WiFi-based location\n- Kiểm tra Location Services trong Windows Settings\n- Thử trên điện thoại để có kết quả tốt hơn';
            break;
          case 3: // TIMEOUT
            errorMessage += '\n\n💡 Timeout: Mất quá nhiều thời gian để lấy vị trí\n- Bật WiFi hoặc di chuyển gần cửa sổ\n- Thử lại';
            break;
        }
        
        setError(errorMessage);
        setIsTracking(false);
      },
      options
    );

    // Theo dõi liên tục
    const id = navigator.geolocation.watchPosition(
      (position) => {
        console.log('📍 Position update:', position);
        const fakeDetection = detectFakeGPS(position);
        const enrichedPosition = {
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            altitudeAccuracy: position.coords.altitudeAccuracy,
            heading: position.coords.heading,
            speed: position.coords.speed
          },
          timestamp: position.timestamp,
          fakeDetection,
          receivedAt: new Date().toISOString()
        };
        setLocationData(enrichedPosition);
        setLocationHistory(prev => [...prev, enrichedPosition].slice(-10));
      },
      (err) => {
        console.error('❌ Watch Error:', err);
        setError(`Watch Error: ${err.message}`);
      },
      options
    );

    setWatchId(id);
  };

  // Dừng tracking
  const stopTracking = () => {
    console.log('⏹️ Stopping GPS tracking...');
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
    setIsLoading(false);
  };

  // Clear history
  const clearHistory = () => {
    setLocationHistory([]);
    setLocationData(null);
    setError(null);
  };

  // Cleanup khi component unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString('vi-VN');
  };

  return (
    <div className="gps-test-container">
      <div className="gps-header">
        <h1>🛰️ GPS Test Component</h1>
        <p className="subtitle">Test GPS thật vs GPS giả mạo (Fake GPS Detection)</p>
      </div>

      {/* Control Buttons */}
      <div className="gps-controls">
        <button
          className={`btn ${isTracking ? 'btn-danger' : 'btn-primary'}`}
          onClick={isTracking ? stopTracking : startTracking}
          disabled={isLoading}
        >
          {isLoading ? '⏳ Đang lấy vị trí...' : isTracking ? '⏹️ Dừng Tracking' : '▶️ Bắt đầu Tracking'}
        </button>
        <button
          className="btn btn-secondary"
          onClick={clearHistory}
          disabled={locationHistory.length === 0}
        >
          🗑️ Xóa lịch sử
        </button>
      </div>

      {/* Loading State */}
      {isLoading && !error && (
        <div className="loading-box">
          <div className="loading-spinner"></div>
          <div>
            <p>
              <strong>🔍 Đang tìm vị trí của bạn...</strong><br/>
              <small>Laptop thường không có GPS, sẽ dùng WiFi/IP location (độ chính xác thấp hơn)</small><br/>
              <small>Để có kết quả tốt nhất, hãy:</small>
            </p>
            <ul style={{textAlign: 'left', marginTop: '10px', display: 'inline-block'}}>
              <li>✅ Bật WiFi</li>
              <li>✅ Cho phép truy cập Location khi browser hỏi</li>
              <li>✅ Hoặc test trên điện thoại để có GPS thật</li>
            </ul>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="error-box">
          <strong>⚠️ Lỗi:</strong> 
          <pre style={{whiteSpace: 'pre-wrap', marginTop: '10px'}}>{error}</pre>
        </div>
      )}

      {/* Current Location Data */}
      {locationData && locationData.coords && (
        <div className="location-data">
          <div className="data-section">
            <h2>📍 Vị trí hiện tại</h2>
            
            {/* Fake GPS Detection Alert */}
            <div className={`fake-detection-alert ${locationData.fakeDetection?.suspicionLevel?.toLowerCase() || 'low'}`}>
              <div className="alert-header">
                <span className="alert-icon">
                  {locationData.fakeDetection?.suspicionLevel === 'HIGH' ? '🚨' : 
                   locationData.fakeDetection?.suspicionLevel === 'MEDIUM' ? '⚠️' : '✅'}
                </span>
                <span className="alert-title">
                  Fake GPS Detection: {locationData.fakeDetection?.suspicionLevel || 'LOW'}
                </span>
              </div>
              {locationData.fakeDetection?.reasons?.length > 0 && (
                <div className="alert-reasons">
                  <strong>Lý do nghi ngờ:</strong>
                  <ul>
                    {locationData.fakeDetection?.reasons?.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
              {locationData.fakeDetection?.isMocked && (
                <div className="mocked-warning">
                  <strong>⚠️ Hệ thống phát hiện GPS đang bị giả mạo!</strong>
                </div>
              )}
            </div>

            {/* Coordinates */}
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Vĩ độ (Latitude):</span>
                <span className="info-value">{locationData.coords?.latitude?.toFixed(8) || 'N/A'}°</span>
              </div>
              <div className="info-item">
                <span className="info-label">Kinh độ (Longitude):</span>
                <span className="info-value">{locationData.coords?.longitude?.toFixed(8) || 'N/A'}°</span>
              </div>
              <div className="info-item">
                <span className="info-label">Độ chính xác (Accuracy):</span>
                <span className="info-value highlight">
                  {locationData.coords?.accuracy?.toFixed(2) || 'N/A'} meters
                  {locationData.coords?.accuracy < 5 && ' ⚠️ (Quá chính xác - nghi vấn)'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Độ cao (Altitude):</span>
                <span className="info-value">
                  {locationData.coords?.altitude !== null && locationData.coords?.altitude !== undefined
                    ? `${locationData.coords.altitude.toFixed(2)} meters` 
                    : 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Độ chính xác độ cao:</span>
                <span className="info-value">
                  {locationData.coords?.altitudeAccuracy !== null && locationData.coords?.altitudeAccuracy !== undefined
                    ? `${locationData.coords.altitudeAccuracy.toFixed(2)} meters` 
                    : 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Hướng (Heading):</span>
                <span className="info-value">
                  {locationData.coords?.heading !== null && locationData.coords?.heading !== undefined
                    ? `${locationData.coords.heading.toFixed(2)}°` 
                    : 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Tốc độ (Speed):</span>
                <span className="info-value">
                  {locationData.coords?.speed !== null && locationData.coords?.speed !== undefined
                    ? `${(locationData.coords.speed * 3.6).toFixed(2)} km/h` 
                    : 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Timestamp GPS:</span>
                <span className="info-value">{locationData.timestamp ? formatTimestamp(locationData.timestamp) : 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Nhận lúc:</span>
                <span className="info-value">{locationData.receivedAt ? formatTimestamp(new Date(locationData.receivedAt)) : 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Độ trễ (Latency):</span>
                <span className="info-value">
                  {locationData.receivedAt && locationData.timestamp ? Math.abs(new Date(locationData.receivedAt) - locationData.timestamp) + ' ms' : 'N/A'}
                </span>
              </div>
            </div>

            {/* Google Maps Link */}
            <div className="map-link">
              <a
                href={`https://www.google.com/maps?q=${locationData.coords?.latitude || 0},${locationData.coords?.longitude || 0}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link"
              >
                🗺️ Xem trên Google Maps
              </a>
            </div>
          </div>

          {/* Location History */}
          {locationHistory.length > 1 && (
            <div className="data-section">
              <h2>📊 Lịch sử vị trí (10 gần nhất)</h2>
              <div className="history-list">
                {locationHistory.slice().reverse().map((loc, idx) => {
                  const reverseIdx = locationHistory.length - 1 - idx;
                  if (!loc || !loc.coords) return null;
                  return (
                    <div key={idx} className="history-item">
                      <div className="history-header">
                        <span className="history-index">#{reverseIdx + 1}</span>
                        <span className="history-time">
                          {loc.timestamp ? formatTimestamp(loc.timestamp) : 'N/A'}
                        </span>
                        <span className={`history-badge ${loc.fakeDetection?.suspicionLevel?.toLowerCase() || 'low'}`}>
                          {loc.fakeDetection?.suspicionLevel || 'LOW'}
                        </span>
                      </div>
                      <div className="history-coords">
                        📍 {loc.coords?.latitude?.toFixed(6) || '0'}°, {loc.coords?.longitude?.toFixed(6) || '0'}° 
                        {' '}| Accuracy: {loc.coords?.accuracy?.toFixed(2) || '0'}m
                      </div>
                      {reverseIdx > 0 && locationHistory[reverseIdx - 1]?.coords && (
                        <div className="history-movement">
                          🏃 Di chuyển: {calculateDistance(
                            locationHistory[reverseIdx - 1].coords.latitude,
                            locationHistory[reverseIdx - 1].coords.longitude,
                            loc.coords.latitude,
                            loc.coords.longitude
                          ).toFixed(2)}m
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="data-section instructions">
            <h2>📖 Hướng dẫn test</h2>
            <div className="instruction-content">
              <h3>🔍 Cách phát hiện GPS giả:</h3>
              <ul>
                <li><strong>Accuracy quá cao:</strong> GPS giả thường cho accuracy = 0-5m, GPS thật thường 10-50m</li>
                <li><strong>Timestamp không khớp:</strong> GPS giả có thể có độ trễ lớn</li>
                <li><strong>Tốc độ bất thường:</strong> Nhảy vị trí quá nhanh (teleportation)</li>
                <li><strong>Dữ liệu không nhất quán:</strong> Altitude null nhưng altitudeAccuracy có giá trị</li>
                <li><strong>Mocked flag:</strong> Một số thiết bị Android báo trực tiếp GPS đang bị mock</li>
              </ul>
              
              <h3>🧪 Cách test:</h3>
              <ol>
                <li><strong>Test GPS thật:</strong> Nhấn "Bắt đầu Tracking" và quan sát dữ liệu</li>
                <li><strong>Cài Fake GPS app:</strong> Tìm "Fake GPS" trên Play Store/App Store</li>
                <li><strong>Bật Fake GPS:</strong> Set vị trí giả (VD: Paris, Tokyo, ...)</li>
                <li><strong>Test lại:</strong> Refresh page này và nhấn "Bắt đầu Tracking" lại</li>
                <li><strong>So sánh:</strong> Xem các chỉ số màu đỏ/vàng xuất hiện</li>
              </ol>

              <h3>⚠️ Lưu ý:</h3>
              <ul>
                <li>Fake GPS chỉ hoạt động trên thiết bị đã root/jailbreak hoặc Developer Mode</li>
                <li>Một số app Fake GPS cao cấp có thể bypass một số detection method</li>
                <li>GPS thật trong nhà có thể có accuracy thấp (30-100m) là bình thường</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Initial State */}
      {!locationData && !error && !isTracking && (
        <div className="empty-state">
          <div className="empty-icon">🛰️</div>
          <h3>Chưa có dữ liệu GPS</h3>
          <p>Nhấn "Bắt đầu Tracking" để bắt đầu lấy vị trí</p>
        </div>
      )}
    </div>
  );
};

export default GPSTestComponent;
