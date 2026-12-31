import { useState } from "react";
import MapView from "../components/MapView";

function MapPage({ initialLocation, onChooseLocation }) {
  const [point, setPoint] = useState(initialLocation);

  function chooseLocation(location) {
    setPoint(location);
    onChooseLocation(location);
  }

  return (
    <main className="route-page card map-page">
      <h1>Bản đồ cộng đồng</h1>
      <MapView onLocationChange={chooseLocation} initialLocation={initialLocation} />
      {point ? (
        <p>Đã chọn: {point.lat.toFixed(5)}, {point.lng.toFixed(5)}</p>
      ) : (
        <p>Nhấn bản đồ hoặc tìm địa điểm để chọn vị trí.</p>
      )}
    </main>
  );
}

export default MapPage;
