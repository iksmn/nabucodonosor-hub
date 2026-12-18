import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';

interface CityClock {
  code: string;
  label: string;
  timeZone: string;
}

const CITIES: CityClock[] = [
  { code: 'LAX', label: 'LA', timeZone: 'America/Los_Angeles' },
  { code: 'NYC', label: 'NY', timeZone: 'America/New_York' },
  { code: 'LON', label: 'LONDRES', timeZone: 'Europe/London' },
  { code: 'PAR', label: 'PARIS', timeZone: 'Europe/Paris' },
  { code: 'AMS', label: 'AMSTERDAM', timeZone: 'Europe/Amsterdam' },
  { code: 'MOW', label: 'MOSCOW', timeZone: 'Europe/Moscow' },
  { code: 'THR', label: 'TEERÃ', timeZone: 'Asia/Tehran' },
  { code: 'DEL', label: 'DELHI', timeZone: 'Asia/Kolkata' },
  { code: 'PEK', label: 'PEQUIM', timeZone: 'Asia/Shanghai' },
  { code: 'TYO', label: 'TÓQUIO', timeZone: 'Asia/Tokyo' },
];

function formatCityTime(now: Date, timeZone: string): { time: string; isDay: boolean } {
  const time = new Intl.DateTimeFormat('pt-BR', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).format(now);
  const h = Number(hourStr);
  return { time, isDay: h >= 6 && h < 18 };
}

export function WorldClockTicker() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const renderStrip = (prefix: string) => (
    <div className="flex items-center gap-6 pr-6 shrink-0">
      {CITIES.map((city) => {
        const { time, isDay } = formatCityTime(now, city.timeZone);
        return (
          <div
            key={`${prefix}_${city.code}`}
            className="inline-flex items-center gap-2 font-mono text-[11px] whitespace-nowrap"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isDay ? 'bg-[var(--cyber-yellow)]' : 'bg-[var(--accent)]'
              }`}
            />
            <span className="text-[var(--muted)]">{city.code}</span>
            <span className="font-semibold text-[var(--text)]">{city.label}</span>
            <span className="text-[var(--success)] tabular-nums font-semibold">{time}</span>
            <span className="text-[var(--border)] select-none">│</span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="w-full border-b border-[var(--border)] bg-[var(--bg)]/95 overflow-hidden ticker-wrap"
      aria-label="Horários mundiais em tempo real"
    >
      <div className="flex items-center h-7">
        <div className="hidden sm:flex items-center gap-1.5 px-3 h-full border-r border-[var(--border)] bg-[var(--surface)] font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent)] shrink-0 z-10">
          <Globe className="w-3 h-3" />
          <span>WORLD_FEED</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="ticker-track">
            {renderStrip('a')}
            {renderStrip('b')}
          </div>
        </div>
      </div>
    </div>
  );
}
