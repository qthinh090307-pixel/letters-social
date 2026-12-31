import { useEffect, useRef, useState } from "react";
import goongjs from "@goongmaps/goong-js";
import "@goongmaps/goong-js/dist/goong-js.css";

const HCM = [106.7009, 10.7769];
const GEOCODE_URL = "https://rsapi.goong.io/Geocode";
const OSM_SEARCH_URL = "https://nominatim.openstreetmap.org/search";

function MapView({ onLocationChange, initialLocation = null }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialLocationRef = useRef(initialLocation);
  const searchControllerRef = useRef(null);
  const lastOsmRequestRef = useRef(0);
  const [address, setAddress] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchNotice, setSearchNotice] = useState("");
  const [mapError, setMapError] = useState("");
  const token = import.meta.env.VITE_GOONG_API_KEY;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return undefined;

    setMapError("");
    const location = initialLocationRef.current;
    const center = location ? [location.lng, location.lat] : HCM;
    const map = new goongjs.Map({
      accessToken: token,
      container: containerRef.current,
      style: "https://tiles.goong.io/assets/goong_map_web.json",
      center,
      zoom: 11,
    });
    const marker = new goongjs.Marker({ color: "#e63946" })
      .setLngLat(center)
      .addTo(map);
    map.addControl(new goongjs.NavigationControl());
    mapRef.current = map;
    markerRef.current = marker;

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }

    function handleMapError(event) {
      if (event.error?.status === 403) {
        setMapError("Goong từ chối tải bản đồ (403). Kiểm tra quyền Maps/Map Tiles và domain localhost của API key.");
        return;
      }
      setMapError("Không tải được nền bản đồ Goong. Kiểm tra kết nối Internet và cấu hình API key.");
    }

    map.on("click", selectPoint);
    map.on("error", handleMapError);

    return () => {
      searchControllerRef.current?.abort();
      map.off("click", selectPoint);
      map.off("error", handleMapError);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  async function handleSearch(event) {
    event.preventDefault();
    const query = address.trim();
    if (!query) {
      setSearchError("Nhập tên địa điểm hoặc địa chỉ cần tìm.");
      return;
    }

    searchControllerRef.current?.abort();
    const controller = new AbortController();
    searchControllerRef.current = controller;
    setSearching(true);
    setSearchError("");
    setSearchNotice("");

    try {
      const url = new URL(GEOCODE_URL);
      url.searchParams.set("address", query);
      url.searchParams.set("api_key", token);
      let result;
      let usedOsm = false;

      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Goong Geocoding trả HTTP ${response.status}.`);
        }

        const data = await response.json();
        const goongResult = data.results?.[0];
        const goongLocation = goongResult?.geometry?.location;
        if (data.status !== "OK" || !goongLocation
          || typeof goongLocation.lat !== "number" || typeof goongLocation.lng !== "number") {
          throw new Error("Goong không tìm thấy địa điểm phù hợp.");
        }
        result = {
          point: { lng: goongLocation.lng, lat: goongLocation.lat },
          label: goongResult.formatted_address || query,
        };
      } catch (goongError) {
        if (goongError.name === "AbortError") throw goongError;

        const waitMs = Math.max(0, 1000 - (Date.now() - lastOsmRequestRef.current));
        if (waitMs) await new Promise(resolve => window.setTimeout(resolve, waitMs));
        if (controller.signal.aborted) return;
        lastOsmRequestRef.current = Date.now();

        const osmUrl = new URL(OSM_SEARCH_URL);
        osmUrl.searchParams.set("q", query);
        osmUrl.searchParams.set("format", "jsonv2");
        osmUrl.searchParams.set("limit", "1");
        osmUrl.searchParams.set("countrycodes", "vn");
        osmUrl.searchParams.set("accept-language", "vi");
        const osmResponse = await fetch(osmUrl, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!osmResponse.ok) {
          throw new Error(
            `Tìm kiếm dự phòng OpenStreetMap thất bại (HTTP ${osmResponse.status}).`,
            { cause: goongError },
          );
        }

        const osmResults = await osmResponse.json();
        const osmResult = osmResults[0];
        const lat = Number(osmResult?.lat);
        const lng = Number(osmResult?.lon);
        if (!osmResult || !Number.isFinite(lat) || !Number.isFinite(lng)) {
          throw new Error(
            "Không tìm thấy địa điểm. Hãy thêm quận/huyện và thành phố, ví dụ: 12 Trịnh Đình Thảo, Tân Phú, TP.HCM.",
            { cause: goongError },
          );
        }

        result = {
          point: { lng, lat },
          label: osmResult.display_name || query,
        };
        usedOsm = true;
      }

      if (controller.signal.aborted) return;
      markerRef.current?.setLngLat([result.point.lng, result.point.lat]);
      mapRef.current?.flyTo({ center: [result.point.lng, result.point.lat], zoom: 15 });
      callbackRef.current?.(result.point);
      setAddress(result.label);
      if (usedOsm) setSearchNotice("Goong không khả dụng; kết quả dự phòng lấy từ OpenStreetMap.");
    } catch (error) {
      if (error.name !== "AbortError") {
        setSearchError(error.message || "Không thể tìm địa điểm.");
      }
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }

  if (!token) {
    return (
      <p role="alert">
        Chưa cấu hình VITE_GOONG_API_KEY. Thêm key Goong vào file .env.local ở thư mục dự án
        rồi khởi động lại npm run dev.
      </p>
    );
  }

  return (
    <>
      <form className="map-search" onSubmit={handleSearch}>
        <label className="sr-only" htmlFor="goong-place-search">Tìm địa điểm</label>
        <input
          id="goong-place-search"
          value={address}
          onChange={event => setAddress(event.target.value)}
          placeholder="VD: 12 Trịnh Đình Thảo, Tân Phú, TP.HCM"
          disabled={searching}
        />
        <button type="submit" className="clear-filters" disabled={searching}>
          {searching ? "Đang tìm..." : "Tìm"}
        </button>
      </form>
      {searchError && <p className="map-search-error" role="alert">{searchError}</p>}
      {searchNotice && (
        <p className="map-search-notice" role="status">
          {searchNotice}{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap contributors
          </a>
        </p>
      )}
      {mapError && <p className="map-search-error" role="alert">{mapError}</p>}
      <div ref={containerRef} className="map-container" aria-label="Bản đồ chọn vị trí" />
    </>
  );
}

export default MapView;
