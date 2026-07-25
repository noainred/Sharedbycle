import type { ProviderInfo } from '../types';

/**
 * 통합 대상 업체 목록.
 *
 * 국내 전기자전거 공유 업체들은 현재 공개 실시간 API(GBFS 등)를 제공하지
 * 않으므로 기본값은 데모 시뮬레이션(mode: 'demo')이다. 업체가 GBFS 피드를
 * 공개하거나 제휴 API 키를 확보하면 mode를 'gbfs'로 바꾸고 gbfsUrl만 넣으면
 * 나머지 코드는 그대로 동작한다. (src/providers/gbfs.ts 참고)
 *
 * 코드 수정 없이 환경변수로도 연동할 수 있다: .env(또는 .env.local)에
 * `VITE_GBFS_URL_<업체ID 대문자>` 를 지정하면 해당 업체가 자동으로 GBFS
 * 모드로 전환된다. 예) VITE_GBFS_URL_KAKAO=https://.../gbfs.json
 *
 * color는 각 브랜드의 대표색 근사값이며 지도 위 마커 구분용이다.
 */
const BASE_PROVIDERS: ProviderInfo[] = [
  {
    id: 'kakao',
    name: '카카오 T 바이크',
    company: '카카오모빌리티',
    color: '#F7C600',
    mode: 'demo',
  },
  {
    id: 'elecle',
    name: '일레클',
    company: '나인투원',
    color: '#FF4D4D',
    mode: 'demo',
  },
  {
    id: 'gcoo',
    name: '지쿠',
    company: '지바이크',
    color: '#00C471',
    mode: 'demo',
  },
  {
    id: 'swing',
    name: '쓰윙',
    company: '더스윙',
    color: '#7B5CFF',
    mode: 'demo',
  },
  {
    id: 'tazo',
    name: '타조',
    company: 'LG헬로비전',
    color: '#FF8A00',
    mode: 'demo',
  },
  {
    id: 'beam',
    name: '빔',
    company: 'Beam Mobility Korea',
    color: '#B14CF0',
    mode: 'demo',
  },
  {
    id: 'kickgoing',
    name: '킥고잉 바이크',
    company: '올룰로',
    color: '#00B8C4',
    mode: 'demo',
  },
];

/** VITE_GBFS_URL_<ID> 환경변수가 있으면 해당 업체를 GBFS 모드로 전환 */
function applyEnvOverride(provider: ProviderInfo): ProviderInfo {
  const env = import.meta.env as Record<string, string | undefined>;
  const url = env[`VITE_GBFS_URL_${provider.id.toUpperCase()}`];
  return url ? { ...provider, mode: 'gbfs', gbfsUrl: url } : provider;
}

export const PROVIDERS: ProviderInfo[] = BASE_PROVIDERS.map(applyEnvOverride);

export const PROVIDER_MAP: Record<string, ProviderInfo> = Object.fromEntries(
  PROVIDERS.map((p) => [p.id, p]),
);
