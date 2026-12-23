import React from 'react';

const ROUTE_METRICS = [
  {
    name: 'Buttala – Kataragama (B35)',
    incidents: 28,
    pct: 88,
    barClass: 'bg-error',
    textClass: 'text-error',
  },
  {
    name: 'Habarana – Minneriya Rd',
    incidents: 19,
    pct: 62,
    barClass: 'bg-primary-container',
    textClass: 'text-primary',
  },
  {
    name: 'Udawalawe Corridor (B427)',
    incidents: 12,
    pct: 40,
    barClass: 'bg-secondary-container',
    textClass: 'text-secondary',
  },
];

export default function DangerousRoutesChart() {
  return (
    <div className="bg-surface-container rounded-2xl p-space-md flex flex-col gap-space-md shadow-sm border border-border-subtle/60">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h3 className="font-title text-title-md text-on-surface">Dangerous Routes</h3>
          <span className="font-body text-body-sm text-on-surface-variant">
            Highway segments by incident count
          </span>
        </div>
        <span className="material-symbols-outlined text-error">route</span>
      </div>

      <div className="flex flex-col gap-space-sm">
        {ROUTE_METRICS.map((item) => (
          <div key={item.name} className="flex flex-col gap-1">
            <div className="flex items-center justify-between font-label text-label-md">
              <span className="text-on-surface truncate pr-2">{item.name}</span>
              <span className={`${item.textClass} shrink-0`}>{item.incidents} incidents</span>
            </div>
            <div className="w-full h-2.5 bg-surface-container-low rounded-full overflow-hidden">
              <div
                className={`h-full ${item.barClass} rounded-full transition-all duration-500`}
                style={{ width: `${item.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
