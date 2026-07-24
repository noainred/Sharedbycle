/** 공유 자전거 한 대의 실시간 상태 */
export interface Bike {
  /** 업체 내에서 유일한 차량 ID */
  id: string;
  /** 소속 업체 ID (ProviderInfo.id) */
  providerId: string;
  lat: number;
  lng: number;
  /** 배터리 잔량 (0~100). 정보가 없으면 null */
  battery: number | null;
  vehicleType: 'ebike' | 'bike' | 'scooter';
  /** 대여 가능 여부 */
  available: boolean;
}

/** 데이터 공급 방식 — demo: 시뮬레이션, gbfs: 실시간 GBFS 피드 */
export type ProviderMode = 'demo' | 'gbfs';

export interface ProviderInfo {
  id: string;
  /** 서비스명 (예: "카카오 T 바이크") */
  name: string;
  /** 운영사 */
  company: string;
  /** 지도 마커/UI에 쓰이는 브랜드 색상 (근사값) */
  color: string;
  mode: ProviderMode;
  /** mode가 'gbfs'일 때 자동탐색(gbfs.json) URL */
  gbfsUrl?: string;
}

export interface FetchResult {
  providerId: string;
  bikes: Bike[];
  /** 조회 실패 시 사용자에게 보여줄 메시지 */
  error?: string;
}
