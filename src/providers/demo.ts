/**
 * 데모 데이터 시뮬레이터.
 *
 * 실제 업체들이 공개 API를 제공하지 않는 동안 앱이 바로 동작하도록,
 * 주요 서비스 지역(핫스팟) 주변에 차량을 생성하고 새로고침 때마다
 * 이동·배터리 소모·대여/반납을 흉내 낸다.
 */
import type { Bike, FetchResult, ProviderInfo } from '../types';

interface Hotspot {
  name: string;
  lat: number;
  lng: number;
}

/** 주요 서비스 지역 좌표 */
const HOTSPOTS: Record<string, Hotspot> = {
  gangnam: { name: '강남역', lat: 37.4979, lng: 127.0276 },
  hongdae: { name: '홍대입구', lat: 37.5572, lng: 126.9245 },
  yeouido: { name: '여의도', lat: 37.5219, lng: 126.924 },
  jamsil: { name: '잠실', lat: 37.5133, lng: 127.1001 },
  seongsu: { name: '성수', lat: 37.5446, lng: 127.0559 },
  kondae: { name: '건대입구', lat: 37.5405, lng: 127.07 },
  sinchon: { name: '신촌', lat: 37.5551, lng: 126.9368 },
  seoulstn: { name: '서울역', lat: 37.5547, lng: 126.9707 },
  cityhall: { name: '시청·광화문', lat: 37.5665, lng: 126.978 },
  wangsimni: { name: '왕십리', lat: 37.5613, lng: 127.0374 },
  pangyo: { name: '판교역', lat: 37.3948, lng: 127.1112 },
  jeongja: { name: '정자역', lat: 37.367, lng: 127.108 },
  songdo: { name: '인천 송도', lat: 37.3825, lng: 126.6564 },
  seomyeon: { name: '부산 서면', lat: 35.1578, lng: 129.0594 },
  haeundae: { name: '해운대', lat: 35.1631, lng: 129.1635 },
  dunsan: { name: '대전 둔산', lat: 36.3504, lng: 127.3845 },
  jeonju: { name: '전주', lat: 35.8242, lng: 127.148 },
  ulsan: { name: '울산 삼산', lat: 35.5384, lng: 129.3114 },
  jeju: { name: '제주시', lat: 33.4996, lng: 126.5312 },
};

/** 업체별 서비스 지역과 차량 규모 (데모용 가정치) */
const FLEET_PLAN: Record<string, { areas: (keyof typeof HOTSPOTS)[]; count: number; prefix: string }> = {
  kakao: {
    areas: ['pangyo', 'jeongja', 'songdo', 'jeonju', 'ulsan'],
    count: 400,
    prefix: 'KKO',
  },
  elecle: {
    areas: ['gangnam', 'hongdae', 'yeouido', 'jamsil', 'seongsu', 'sinchon', 'wangsimni', 'seoulstn', 'cityhall'],
    count: 600,
    prefix: 'ELC',
  },
  gcoo: {
    areas: ['gangnam', 'kondae', 'seomyeon', 'dunsan', 'jeju', 'hongdae'],
    count: 450,
    prefix: 'GCO',
  },
  swing: {
    areas: ['gangnam', 'hongdae', 'jamsil', 'seongsu', 'sinchon', 'seomyeon', 'kondae'],
    count: 500,
    prefix: 'SWG',
  },
  tazo: {
    areas: ['songdo', 'dunsan'],
    count: 200,
    prefix: 'TZO',
  },
  beam: {
    areas: ['gangnam', 'seongsu', 'haeundae', 'jeju'],
    count: 250,
    prefix: 'BEM',
  },
  kickgoing: {
    areas: ['gangnam', 'pangyo', 'seomyeon'],
    count: 150,
    prefix: 'KCK',
  },
};

/** 핫스팟 중심에서 이 반경(도 단위, 약 1.5km) 안에 차량을 뿌린다 */
const SPREAD = 0.014;
/** 새로고침마다 차량이 움직이는 최대 거리 (약 150m) */
const DRIFT = 0.0014;
/** 새로고침마다 이 비율만큼 대여/반납이 일어나 위치가 재배치된다 */
const TURNOVER = 0.06;

const fleets = new Map<string, Bike[]>();

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/** 중심 근처에 몰리도록 두 난수의 평균을 쓴다 */
function nearCenter(center: number, spread: number): number {
  return center + (rand(-spread, spread) + rand(-spread, spread)) / 2;
}

function spawnBike(providerId: string, seq: number): Bike {
  const plan = FLEET_PLAN[providerId];
  const area = HOTSPOTS[plan.areas[Math.floor(Math.random() * plan.areas.length)]];
  const battery = Math.round(rand(8, 100));
  return {
    id: `${plan.prefix}-${String(seq).padStart(4, '0')}`,
    providerId,
    lat: nearCenter(area.lat, SPREAD),
    lng: nearCenter(area.lng, SPREAD),
    battery,
    vehicleType: 'ebike',
    available: battery > 10,
  };
}

function initFleet(providerId: string): Bike[] {
  const plan = FLEET_PLAN[providerId];
  const bikes: Bike[] = [];
  for (let i = 1; i <= plan.count; i++) {
    bikes.push(spawnBike(providerId, i));
  }
  return bikes;
}

/** 대여/반납·이동·배터리 소모를 한 스텝 진행 */
function tick(bikes: Bike[]): void {
  for (const bike of bikes) {
    if (Math.random() < TURNOVER) {
      // 대여 후 다른 곳에 반납된 것으로 처리: 위치 재배치 + 배터리 소모
      const fresh = spawnBike(bike.providerId, 0);
      bike.lat = fresh.lat;
      bike.lng = fresh.lng;
      bike.battery = Math.max(3, (bike.battery ?? 50) - Math.round(rand(3, 12)));
    } else {
      bike.lat += rand(-DRIFT, DRIFT);
      bike.lng += rand(-DRIFT, DRIFT);
    }
    // 배터리가 바닥나면 교체(수거 후 완충)된 것으로 처리
    if ((bike.battery ?? 0) <= 3 && Math.random() < 0.3) {
      bike.battery = 100;
    }
    bike.available = (bike.battery ?? 0) > 10;
  }
}

export async function fetchDemo(provider: ProviderInfo): Promise<FetchResult> {
  let fleet = fleets.get(provider.id);
  if (!fleet) {
    fleet = initFleet(provider.id);
    fleets.set(provider.id, fleet);
  } else {
    tick(fleet);
  }
  // 실제 네트워크 호출처럼 약간의 지연을 준다
  await new Promise((r) => setTimeout(r, rand(80, 350)));
  return { providerId: provider.id, bikes: fleet.map((b) => ({ ...b })) };
}
