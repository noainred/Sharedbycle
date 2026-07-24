import type { ProviderInfo } from '../types';

interface Props {
  providers: ProviderInfo[];
  enabled: Record<string, boolean>;
  counts: Record<string, number>;
  errors: Record<string, string>;
  minBattery: number;
  onlyAvailable: boolean;
  totalShown: number;
  lastUpdated: Date | null;
  loading: boolean;
  onToggle: (id: string) => void;
  onToggleAll: (on: boolean) => void;
  onMinBattery: (v: number) => void;
  onOnlyAvailable: (v: boolean) => void;
  onRefresh: () => void;
}

export default function Sidebar({
  providers,
  enabled,
  counts,
  errors,
  minBattery,
  onlyAvailable,
  totalShown,
  lastUpdated,
  loading,
  onToggle,
  onToggleAll,
  onMinBattery,
  onOnlyAvailable,
  onRefresh,
}: Props) {
  const allOn = providers.every((p) => enabled[p.id]);

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <h1>
          <span className="logo">🚲</span> Sharedbycle
        </h1>
        <p className="tagline">전기자전거 공유 서비스 통합 지도</p>
      </header>

      <section className="panel">
        <div className="panel-title-row">
          <h2>업체 필터</h2>
          <button className="link-btn" onClick={() => onToggleAll(!allOn)}>
            {allOn ? '전체 해제' : '전체 선택'}
          </button>
        </div>
        <ul className="provider-list">
          {providers.map((p) => (
            <li key={p.id}>
              <label className={`provider-item ${enabled[p.id] ? '' : 'off'}`}>
                <input
                  type="checkbox"
                  checked={enabled[p.id]}
                  onChange={() => onToggle(p.id)}
                />
                <span className="dot" style={{ background: p.color }} />
                <span className="provider-name">
                  {p.name}
                  <small>{p.company}</small>
                </span>
                <span className="count">
                  {errors[p.id] ? '⚠' : (counts[p.id] ?? 0).toLocaleString()}
                </span>
              </label>
              {errors[p.id] && <p className="provider-error">{errors[p.id]}</p>}
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>배터리 필터</h2>
        <div className="battery-filter">
          <input
            type="range"
            min={0}
            max={90}
            step={5}
            value={minBattery}
            onChange={(e) => onMinBattery(Number(e.target.value))}
          />
          <span className="battery-value">{minBattery}% 이상</span>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => onOnlyAvailable(e.target.checked)}
          />
          대여 가능한 자전거만 보기
        </label>
      </section>

      <section className="panel status-panel">
        <div className="total-row">
          <span>표시 중인 자전거</span>
          <b>{totalShown.toLocaleString()}대</b>
        </div>
        <button className="refresh-btn" onClick={onRefresh} disabled={loading}>
          {loading ? '불러오는 중…' : '↻ 새로고침'}
        </button>
        <p className="updated">
          {lastUpdated
            ? `마지막 업데이트 ${lastUpdated.toLocaleTimeString('ko-KR')} · 30초마다 자동 갱신`
            : '데이터를 불러오는 중입니다…'}
        </p>
      </section>

      <footer className="sidebar-footer">
        <p>
          ⓘ 현재는 <b>데모 시뮬레이션 데이터</b>입니다. 국내 업체들이 공개
          실시간 API를 제공하지 않아 실제 서비스 지역을 본뜬 가상 데이터를
          보여줍니다. 실데이터 연동 방법은 README를 참고하세요.
        </p>
      </footer>
    </aside>
  );
}
