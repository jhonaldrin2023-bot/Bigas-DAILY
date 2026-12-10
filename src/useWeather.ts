import { useEffect, useState } from 'react';
import { load, save } from './storage';
import { Forecast, PROVINCES, fetchForecast } from './weather';

export function useWeather(province?: string) {
  const [state, setState] = useState<{ forecast: Forecast | null; stale: boolean; loading: boolean }>(
    { forecast: null, stale: false, loading: true });
  useEffect(() => {
    if (!province) return;
    let alive = true;
    (async () => {
      const p = PROVINCES.find((x) => x.name === province) ?? PROVINCES[0];
      const key = 'forecast:' + p.name;
      const cached = await load<Forecast | null>(key, null);
      if (alive && cached) setState({ forecast: cached, stale: true, loading: true });
      try {
        const f = await fetchForecast(p.lat, p.lon);
        await save(key, f);
        if (alive) setState({ forecast: f, stale: false, loading: false });
      } catch {
        if (alive) setState((s) => ({ forecast: s.forecast, stale: !!s.forecast, loading: false }));
      }
    })();
    return () => { alive = false; };
  }, [province]);
  return state;
}
