import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MapView from './components/MapView';
import Sidebar from './components/Sidebar';
import { PROVIDERS } from './providers/config';
import { fetchAll } from './providers';
import type { Bike } from './types';

/** 자동 새로고침 주기 (ms) */
const REFRESH_INTERVAL = 30_000;

export default function App() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PROVIDERS.map((p) => [p.id, true])),
  );
  const [bikes, setBikes] = useState<Bike[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [minBattery, setMinBattery] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const loadingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const results = await fetchAll(PROVIDERS);
      setBikes(results.flatMap((r) => r.bikes));
      setErrors(
        Object.fromEntries(
          results.filter((r) => r.error).map((r) => [r.providerId, r.error as string]),
        ),
      );
      setLastUpdated(new Date());
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [refresh]);

  const visibleBikes = useMemo(
    () =>
      bikes.filter(
        (b) =>
          enabled[b.providerId] &&
          (b.battery === null || b.battery >= minBattery) &&
          (!onlyAvailable || b.available),
      ),
    [bikes, enabled, minBattery, onlyAvailable],
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const b of visibleBikes) c[b.providerId] = (c[b.providerId] ?? 0) + 1;
    return c;
  }, [visibleBikes]);

  const toggleProvider = (id: string) =>
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleAll = (on: boolean) =>
    setEnabled(Object.fromEntries(PROVIDERS.map((p) => [p.id, on])));

  return (
    <div className={`app ${sidebarOpen ? '' : 'sidebar-closed'}`}>
      <Sidebar
        providers={PROVIDERS}
        enabled={enabled}
        counts={counts}
        errors={errors}
        minBattery={minBattery}
        onlyAvailable={onlyAvailable}
        totalShown={visibleBikes.length}
        lastUpdated={lastUpdated}
        loading={loading}
        onToggle={toggleProvider}
        onToggleAll={toggleAll}
        onMinBattery={setMinBattery}
        onOnlyAvailable={setOnlyAvailable}
        onRefresh={refresh}
      />
      <MapView bikes={visibleBikes} />
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((v) => !v)}
        aria-label={sidebarOpen ? '패널 닫기' : '패널 열기'}
      >
        {sidebarOpen ? '◀' : '▶'}
      </button>
    </div>
  );
}
