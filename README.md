# 🚲 Sharedbycle

**한국 전기자전거 공유 서비스 통합 지도** — 여러 업체에 흩어져 있는 공유 전기자전거 위치를 하나의 지도에서 확인하는 웹 앱입니다.

## 주요 기능

- **통합 지도**: 카카오 T 바이크 · 일레클 · 지쿠 · 쓰윙 · 타조 · 빔 · 킥고잉 바이크를 한 화면에서 확인
- **업체 필터**: 업체별 켜기/끄기, 브랜드 색상으로 마커 구분, 업체별 실시간 대수 표시
- **배터리 필터**: 최소 배터리 잔량(%) 슬라이더, "대여 가능한 자전거만 보기" 옵션
- **자동 갱신**: 30초마다 자동 새로고침 + 수동 새로고침
- **내 위치 이동**: 브라우저 위치 정보로 현재 위치 주변 자전거 확인
- **모바일 대응**: 좁은 화면에서는 사이드바가 슬라이드 패널로 전환

## 실행 방법

```bash
npm install
npm run dev      # 개발 서버 (http://localhost:5173)
npm run build    # 프로덕션 빌드 (dist/)
```

## ⚠️ 데이터에 관한 안내

국내 전기자전거 공유 업체들은 현재 **공개 실시간 위치 API를 제공하지 않습니다**
(GBFS 미공개, 앱 내부 API는 약관상 무단 사용 불가). 그래서 이 앱은 기본적으로
각 업체의 실제 서비스 지역을 본뜬 **데모 시뮬레이션 데이터**를 표시합니다.
새로고침할 때마다 차량 이동·배터리 소모·대여/반납이 시뮬레이션됩니다.

### 업체별 API 제공 현황 (2026년 7월 확인)

| 확인 경로 | 결과 |
|---|---|
| 카카오모빌리티 디벨로퍼스 (developers.kakaomobility.com) | 길찾기 API·내비 SDK만 제공. 바이크 위치 조회 API 없음 |
| GBFS 국제 카탈로그 (MobilityData systems.csv) | 한국 시스템 등록 없음 (카카오·지쿠·쓰윙 등 전무) |
| 공공데이터포털 (data.go.kr) | 민간 전기자전거 위치 데이터셋 없음 |

즉 현재 국내 민간 업체의 공개 실시간 위치 API는 확인되지 않았습니다. 제휴(B2B)
계약을 통해 API를 받은 경우 아래 방법으로 바로 연동할 수 있습니다.

### 실제 데이터 연동 방법

아키텍처는 업체별 어댑터 구조라서, 실데이터 소스가 생기면 코드 수정 없이 설정만 바꾸면 됩니다.

1. **환경변수로 연동 (권장, 코드 수정 불필요)** — `.env.example`을 `.env.local`로 복사한 뒤 해당 업체의 GBFS 자동탐색 문서 URL을 지정하세요. 지정된 업체는 자동으로 데모 대신 실데이터를 사용합니다.

   ```bash
   cp .env.example .env.local
   # .env.local 편집:
   # VITE_GBFS_URL_KAKAO=https://제공받은주소/gbfs.json
   ```

2. **GBFS 피드가 있는 경우 (설정 파일 수정)** — [`src/providers/config.ts`](src/providers/config.ts)에서 해당 업체의 `mode`를 `'gbfs'`로 바꾸고 `gbfsUrl`에 자동탐색 문서(`gbfs.json`) URL을 지정하세요. GBFS 2.x(`free_bike_status`)와 3.x(`vehicle_status`)를 모두 지원합니다.

   ```ts
   {
     id: 'example',
     name: '예시 업체',
     company: '예시(주)',
     color: '#00C471',
     mode: 'gbfs',
     gbfsUrl: 'https://example.com/gbfs/gbfs.json',
   }
   ```

3. **GBFS가 아닌 자체/제휴 API가 있는 경우** — [`src/providers/`](src/providers/)에 어댑터 파일을 추가하고 `fetchProvider()`(`src/providers/index.ts`)에 분기를 추가하세요. 어댑터는 `Promise<FetchResult>` 하나만 반환하면 됩니다.

> 브라우저에서 직접 호출하는 구조이므로, 제공받은 API가 CORS를 허용하지
> 않거나 API 키를 숨겨야 한다면 간단한 중계 서버(프록시)를 두는 것이
> 안전합니다. 필요 시 이슈로 남겨 주세요.

> 참고: 업체 앱의 비공개 API를 리버스 엔지니어링해 사용하는 것은 각 서비스
> 약관 위반일 수 있습니다. 공식 제휴 또는 공개 피드를 이용하세요.

## 프로젝트 구조

```
src/
├── main.tsx                 # 진입점
├── App.tsx                  # 상태 관리 (필터, 주기 갱신)
├── types.ts                 # Bike / ProviderInfo / FetchResult 타입
├── components/
│   ├── MapView.tsx          # Leaflet 지도, 마커, 팝업, 내 위치 버튼
│   └── Sidebar.tsx          # 업체·배터리 필터, 상태 패널
└── providers/
    ├── config.ts            # 업체 목록 (여기서 업체 추가/모드 변경)
    ├── index.ts             # 어댑터 라우팅 + 병렬 조회
    ├── demo.ts              # 데모 시뮬레이터 (서비스 지역 기반)
    └── gbfs.ts              # 범용 GBFS 어댑터 (2.x / 3.x)
```

## 기술 스택

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/) + TypeScript
- [Leaflet](https://leafletjs.com/) + OpenStreetMap 타일 (API 키 불필요)

## 라이선스 / 상표 고지

각 서비스명과 브랜드 색상은 해당 업체의 자산이며, 이 프로젝트는 어떤 업체와도
제휴 관계가 없는 독립 프로젝트입니다.
