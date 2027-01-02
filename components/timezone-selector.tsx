'use client';

import React, { useMemo } from 'react';
import { useCron } from '@/hooks/useCron';
import { listTzs } from '@/lib/timezone';
import { DIALECTS } from '@/lib/cron/dialects';

export function TimezoneSelector() {
  const { state, dispatch } = useCron();
  const allTzs = useMemo(() => listTzs(), []);
  const meta = DIALECTS[state.dialect];

  const handleTzChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_TZ', tz: e.target.value });
  };

  return (
    <div className="flex items-center bg-card border-[1.5px] border-border rounded-[4px] shadow-ll-slip px-2.5 py-1.5">
      <label
        htmlFor="timezone-selector"
        className="font-mono text-[11px] font-semibold text-muted-foreground mr-2 shrink-0 select-none"
      >
        Timezone
      </label>
      <span className="font-mono text-[10px] font-bold bg-primary text-primary-foreground px-1.5 py-0.5 mr-2 border border-border shrink-0 select-none">
        {state.tz === 'UTC' ? 'UTC' : 'TZ'}
      </span>
      <input
        id="timezone-selector"
        data-testid="tz-input"
        list="timezones-list"
        value={state.tz}
        onChange={handleTzChange}
        placeholder="UTC, America/New_York"
        autoComplete="off"
        className="bg-transparent font-mono text-xs font-semibold text-foreground focus:outline-none w-36 sm:w-44"
      />
      <datalist id="timezones-list">
        {allTzs.map((tz) => (
          <option key={tz} value={tz} />
        ))}
      </datalist>
      {meta?.utcOnly && (
        <span className="ml-1.5 text-[10px] font-mono font-bold bg-secondary text-secondary-foreground px-1.5 py-0.5 border border-border shrink-0">
          UTC only
        </span>
      )}
    </div>
  );
}
