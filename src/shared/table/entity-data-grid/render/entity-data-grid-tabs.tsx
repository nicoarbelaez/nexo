'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type EntityDataGridTab<TValue extends string> = {
  value: TValue;
  label: string;
  /** Rows matching this tab, ignoring the tab itself. Omit to hide the badge. */
  count?: number;
};

type EntityDataGridTabsProps<TValue extends string> = {
  value: TValue;
  tabs: readonly EntityDataGridTab<TValue>[];
  onChange: (value: TValue) => void;
};

export function shouldShowTabCount(count: number | undefined): boolean {
  return count != null;
}

/**
 * Status tabs in the underline (`line`) style: label + muted count badge.
 */
export function EntityDataGridTabs<TValue extends string>({
  value,
  tabs,
  onChange,
}: EntityDataGridTabsProps<TValue>) {
  return (
    <Tabs
      className="gap-0"
      value={value}
      onValueChange={(next) => {
        const match = tabs.find((tab) => tab.value === next);
        if (match) onChange(match.value);
      }}
    >
      <TabsList variant="line" className="gap-5 bg-transparent">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="gap-2 px-0 pt-0 pb-2.5 text-sm">
            <span>{tab.label}</span>
            {shouldShowTabCount(tab.count) ? (
              <span className="bg-muted text-muted-foreground inline-flex min-w-5 items-center justify-center rounded-md px-1.5 py-0.5 text-xs tabular-nums">
                {tab.count}
              </span>
            ) : null}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
