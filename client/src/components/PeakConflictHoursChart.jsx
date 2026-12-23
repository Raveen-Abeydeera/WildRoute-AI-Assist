import React from 'react';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const DATA = [
  { time: '00:00', incidents: 22, level: 'low' },
  { time: '02:00', incidents: 18, level: 'low' },
  { time: '04:00', incidents: 15, level: 'low' },
  { time: '06:00', incidents: 35, level: 'mid' },
  { time: '08:00', incidents: 45, level: 'mid' },
  { time: '10:00', incidents: 24, level: 'low' },
  { time: '12:00', incidents: 14, level: 'low' },
  { time: '14:00', incidents: 20, level: 'low' },
  { time: '16:00', incidents: 68, level: 'high' },
  { time: '18:00', incidents: 95, level: 'peak' },
  { time: '20:00', incidents: 88, level: 'peak' },
  { time: '22:00', incidents: 54, level: 'high' },
];

const getBarFill = (level) => {
  if (level === 'peak') return '#BA1A1A';
  if (level === 'high') return '#1C6758';
  if (level === 'mid') return '#3D8361';
  return '#D6CDA4';
};

export default function PeakConflictHoursChart() {
  return (
    <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60">
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <h3 className="font-title text-title-md text-on-surface">Peak Conflict Hours</h3>
          <span className="font-body text-body-sm text-on-surface-variant">
            24-hour dusk-to-dawn crossing window
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-error-container text-on-error-container font-mono text-label-sm uppercase shrink-0">
          18:00–21:00
        </span>
      </div>

      <div className="w-full h-36 bg-surface-container-low rounded-xl p-space-sm">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={DATA} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
            <XAxis
              dataKey="time"
              interval={2}
              tick={{ fill: '#57615D', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(28,103,88,0.08)' }}
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #BEC9C4',
                backgroundColor: '#FFFFFF',
                color: '#181C1B',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="incidents" name="Incidents" radius={[4, 4, 0, 0]}>
              {DATA.map((entry, idx) => (
                <Cell key={idx} fill={getBarFill(entry.level)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between font-mono text-label-sm text-on-surface-variant">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span className="text-error font-semibold">18:00</span>
        <span>23:59</span>
      </div>
    </div>
  );
}
