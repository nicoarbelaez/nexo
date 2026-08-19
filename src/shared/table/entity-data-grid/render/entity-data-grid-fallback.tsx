import { PlusIcon } from 'lucide-react';

import { Frame, FrameFooter, FrameHeader } from '@/components/reui/frame';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { EntityTableSkeleton } from '@/shared/table/entity-data-grid/render/entity-table-skeleton';

type EntityDataGridFallbackProps = {
  tabLabels: readonly string[];
  createLabel: string;
};

/**
 * RSC/Suspense chrome for list pages: static tabs and CTA, skeleton only
 * where rows/counts come from the server. Same anatomy as `EntityDataGrid`
 * (tabs+toolbar header, content, pagination footer) via `Frame` — kept in
 * sync by construction, not by hand.
 */
export function EntityDataGridFallback({ tabLabels, createLabel }: EntityDataGridFallbackProps) {
  const initialTab = tabLabels[0] ?? 'tab';

  return (
    <Frame dense className={cn('bg-card w-full')}>
      <FrameHeader className={cn('gap-0 p-0')}>
        <div className="px-5 pt-3">
          <Tabs className="gap-0" defaultValue={initialTab}>
            <TabsList variant="line" className="gap-5 bg-transparent">
              {tabLabels.map((label) => (
                <TabsTrigger
                  key={label}
                  value={label}
                  disabled
                  className="gap-2 px-0 pt-0 pb-2.5 text-sm"
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <Separator />
        <div className="flex justify-end px-5 py-3">
          <Button type="button" disabled className="w-full sm:w-auto">
            <PlusIcon className="size-4" aria-hidden />
            {createLabel}
          </Button>
        </div>
      </FrameHeader>

      <div className="px-0.75">
        <Card className="p-0 shadow-xs">
          <EntityTableSkeleton />
        </Card>
      </div>

      <FrameFooter className={cn('px-5 py-3')}>
        <div className="flex w-full items-center justify-between gap-2">
          <p className="text-muted-foreground text-sm">Filas por página</p>
          <Skeleton className="h-4 w-32" />
        </div>
      </FrameFooter>
    </Frame>
  );
}
