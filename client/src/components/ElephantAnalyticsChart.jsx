import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const SIGHTING_DATA = {
  '7D': {
    summary: 'Peak: 35 sightings',
    rows: [
      { period: 'Mon', sightings: 12, herds: 5 },
      { period: 'Tue', sightings: 19, herds: 8 },
      { period: 'Wed', sightings: 15, herds: 6 },
      { period: 'Thu', sightings: 22, herds: 11 },
      { period: 'Fri', sightings: 28, herds: 14 },
      { period: 'Sat', sightings: 35, herds: 18 },
      { period: 'Sun', sightings: 31, herds: 15 },
    ],
  },
  '30D': {
    summary: 'Peak: 210 sightings',
    rows: [
      { period: 'Jan', sightings: 120, herds: 42 },
      { period: 'Feb', sightings: 145, herds: 51 },
      { period: 'Mar', sightings: 110, herds: 39 },
      { period: 'Apr', sightings: 180, herds: 64 },
      { period: 'May', sightings: 210, herds: 72 },
      { period: 'Jun', sightings: 195, herds: 66 },
    ],
  },
  '1Y': {
    summary: 'Peak: 2,340 sightings',
    rows: [
      { period: '2022', sightings: 1450, herds: 310 },
      { period: '2023', sightings: 1620, herds: 345 },
      { period: '2024', sightings: 1890, herds: 382 },
      { period: '2025', sightings: 2100, herds: 412 },
      { period: '2026', sightings: 2340, herds: 448 },
    ],
  },
};

export default function ElephantAnalyticsChart() {
  const [range, setRange] = useState('7D');
  const current = SIGHTING_DATA[range];

  return (
    <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60">
      <div className="flex items-center justify-between gap-space-sm">
        <div className="flex flex-col">
          <h3 className="font-title text-title-md text-on-surface">Elephant Analytics</h3>
          <span className="font-body text-body-sm text-on-surface-variant">
            Sighting frequency &amp; herd counts
          </span>
        </div>
        <div className="flex items-center bg-surface-container-low p-1 rounded-lg gap-1" role="tablist">
          {['7D', '30D', '1Y'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
                range === r
                  ? 'bg-primary-container text-on-primary-container shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full h-44 bg-surface-container-low rounded-xl p-space-sm">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={current.rows} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <defs>
              <linearGradient id="wrForestGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1C6758" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#1C6758" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#BEC9C4" strokeOpacity={0.5} />
            <XAxis
              dataKey="period"
              stroke="#57615D"
              tick={{ fill: '#57615D', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              stroke="#57615D"
              tick={{ fill: '#57615D', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #BEC9C4',
                backgroundColor: '#FFFFFF',
                color: '#181C1B',
                fontSize: '12px',
              }}
            />
            <Area
              type="monotone"
              dataKey="sightings"
              name="Sightings"
              stroke="#1C6758"
              strokeWidth={2.5}
              fill="url(#wrForestGrad)"
              activeDot={{ r: 5, fill: '#1C6758', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="herds"
              name="Herd Count"
              stroke="#3D8361"
              strokeWidth={2}
              strokeDasharray="4 3"
              fill="none"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-on-surface-variant font-label text-label-sm">
        <div className="flex items-center gap-space-md">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-primary-container" />
            Sightings
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary-container" />
            Herd Count
          </span>
        </div>
        <span className="text-primary">{current.summary}</span>
      </div>
    </div>
  );
}
