/* eslint-disable react/require-default-props */
import { BarChart3, RotateCcw } from 'lucide-react';
import { ReactNode } from 'react';

import { cn } from '@app/utils';

export type StatItem = {
  label: string;
  value: ReactNode;
};

type StatsPanelProps = {
  title: string;
  items: StatItem[];
  /** Small print under the numbers, like a per-mode breakdown. */
  footer?: ReactNode;
  resetLabel: string;
  confirmReset: string;
  onReset: () => void;
  className?: string;
};

/** Saved stats of a game, with a button to wipe them. */
export function StatsPanel({
  title,
  items,
  footer,
  resetLabel,
  confirmReset,
  onReset,
  className,
}: StatsPanelProps) {
  function handleReset() {
    // eslint-disable-next-line no-alert
    if (window.confirm(confirmReset)) onReset();
  }

  return (
    <section
      className={cn('w-full rounded-xl bg-blue-100 px-4 py-3', className)}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
          <BarChart3 className="h-4 w-4 text-pink" />
          {title}
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1 text-xs text-gray-100 hover:text-pink"
        >
          <RotateCcw className="h-3 w-3" />
          {resetLabel}
        </button>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        {items.map(({ label, value }) => (
          <div key={label} className="flex flex-col">
            <dt className="text-[11px] uppercase tracking-wide text-gray-100">
              {label}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-white">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      {footer && <p className="mt-3 text-xs text-gray-100">{footer}</p>}
    </section>
  );
}
