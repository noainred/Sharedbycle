/**
 * 범용 GBFS(General Bikeshare Feed Specification) 어댑터.
 *
 * 업체가 GBFS 피드를 공개하면 config.ts에서 mode: 'gbfs' + gbfsUrl만 지정하면
 * 된다. GBFS 2.x(free_bike_status)와 3.x(vehicle_status)를 모두 지원한다.
 * https://github.com/MobilityData/gbfs
 */
import type { Bike, FetchResult, ProviderInfo } from '../types';

interface GbfsFeed {
  name: string;
  url: string;
}

/** gbfs.json 자동탐색 문서에서 차량 상태 피드 URL을 찾는다 */
async function discoverVehicleFeed(gbfsUrl: string): Promise<string> {
  const res = await fetch(gbfsUrl);
  if (!res.ok) throw new Error(`gbfs.json 조회 실패 (HTTP ${res.status})`);
  const doc = await res.json();

  // GBFS 3.x: data.feeds / GBFS 2.x: data[lang].feeds
  let feeds: GbfsFeed[] | undefined = doc?.data?.feeds;
  if (!feeds && doc?.data && typeof doc.data === 'object') {
    const firstLang = Object.values(doc.data)[0] as { feeds?: GbfsFeed[] } | undefined;
    feeds = firstLang?.feeds;
  }
  if (!feeds) throw new Error('gbfs.json에서 피드 목록을 찾지 못했습니다');

  const feed =
    feeds.find((f) => f.name === 'vehicle_status') ??
    feeds.find((f) => f.name === 'free_bike_status');
  if (!feed) throw new Error('차량 상태 피드(vehicle_status/free_bike_status)가 없습니다');
  return feed.url;
}

interface GbfsVehicle {
  bike_id?: string;
  vehicle_id?: string;
  lat: number;
  lon: number;
  is_disabled?: boolean;
  is_reserved?: boolean;
  current_fuel_percent?: number; // GBFS 3.x: 0.0~1.0
  current_range_meters?: number;
  vehicle_type_id?: string;
}

/** 배터리 잔량 추정: fuel_percent가 없으면 주행가능거리(최대 60km 가정)로 환산 */
function estimateBattery(v: GbfsVehicle): number | null {
  if (typeof v.current_fuel_percent === 'number') {
    return Math.round(v.current_fuel_percent * 100);
  }
  if (typeof v.current_range_meters === 'number') {
    return Math.min(100, Math.round((v.current_range_meters / 60000) * 100));
  }
  return null;
}

export async function fetchGbfs(provider: ProviderInfo): Promise<FetchResult> {
  try {
    if (!provider.gbfsUrl) throw new Error('gbfsUrl이 설정되지 않았습니다');
    const feedUrl = await discoverVehicleFeed(provider.gbfsUrl);
    const res = await fetch(feedUrl);
    if (!res.ok) throw new Error(`차량 피드 조회 실패 (HTTP ${res.status})`);
    const doc = await res.json();
    const vehicles: GbfsVehicle[] = doc?.data?.vehicles ?? doc?.data?.bikes ?? [];

    const bikes: Bike[] = vehicles
      .filter((v) => typeof v.lat === 'number' && typeof v.lon === 'number')
      .map((v, i) => ({
        id: v.vehicle_id ?? v.bike_id ?? `${provider.id}-${i}`,
        providerId: provider.id,
        lat: v.lat,
        lng: v.lon,
        battery: estimateBattery(v),
        vehicleType: 'ebike' as const,
        available: !v.is_disabled && !v.is_reserved,
      }));

    return { providerId: provider.id, bikes };
  } catch (e) {
    return {
      providerId: provider.id,
      bikes: [],
      error: e instanceof Error ? e.message : String(e),
    };
  }
}
