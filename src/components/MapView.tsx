import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Bike } from '../types';
import { PROVIDER_MAP } from '../providers/config';

interface Props {
  bikes: Bike[];
}

/** 서울 중심 초기 화면 */
const INITIAL_CENTER: L.LatLngTuple = [37.5296, 126.995];
const INITIAL_ZOOM = 12;

function batteryColor(battery: number | null): string {
  if (battery === null) return '#9aa0a6';
  if (battery >= 60) return '#28a745';
  if (battery >= 30) return '#f0a500';
  return '#e03131';
}

function popupHtml(bike: Bike): string {
  const provider = PROVIDER_MAP[bike.providerId];
  const battery = bike.battery;
  const batteryRow =
    battery === null
      ? '<div class="popup-row">배터리 정보 없음</div>'
      : `<div class="popup-row">
           <span class="popup-label">배터리</span>
           <span class="battery-track"><span class="battery-fill" style="width:${battery}%;background:${batteryColor(battery)}"></span></span>
           <b>${battery}%</b>
         </div>`;
  return `
    <div class="bike-popup">
      <div class="popup-provider" style="color:${provider.color}">● ${provider.name}</div>
      <div class="popup-id">${bike.id}</div>
      ${batteryRow}
      <div class="popup-row">
        <span class="popup-status ${bike.available ? 'ok' : 'no'}">
          ${bike.available ? '대여 가능' : '대여 불가'}
        </span>
      </div>
    </div>`;
}

export default function MapView({ bikes }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  // 지도 초기화 (1회)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      preferCanvas: true,
      zoomControl: false,
    }).setView(INITIAL_CENTER, INITIAL_ZOOM);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  // 차량 마커 갱신
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();

    for (const bike of bikes) {
      const provider = PROVIDER_MAP[bike.providerId];
      const marker = L.circleMarker([bike.lat, bike.lng], {
        radius: 6,
        color: '#ffffff',
        weight: 1.5,
        fillColor: provider.color,
        fillOpacity: bike.available ? 0.95 : 0.35,
      });
      marker.bindPopup(popupHtml(bike), { closeButton: false });
      layer.addLayer(marker);
    }
  }, [bikes]);

  // 내 위치로 이동
  const locateMe = () => {
    const map = mapRef.current;
    if (!map || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        map.flyTo([pos.coords.latitude, pos.coords.longitude], 15);
      },
      () => alert('위치 정보를 가져올 수 없습니다.'),
    );
  };

  return (
    <div className="map-wrap">
      <div ref={containerRef} className="map" />
      <button className="locate-btn" onClick={locateMe} title="내 위치로 이동" aria-label="내 위치로 이동">
        ◎
      </button>
    </div>
  );
}
