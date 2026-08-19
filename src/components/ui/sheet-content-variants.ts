import { cva, type VariantProps } from 'class-variance-authority';

const sheetMotion =
  'data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem]';

const floatingPanel =
  'max-w-none overflow-hidden rounded-xl p-0 h-[calc(100svh-2rem)] w-[min(32rem,calc(100vw-2rem))]';

const floatingHorizontal = 'inset-x-4 h-auto w-auto max-w-none overflow-hidden rounded-xl p-0';

export const sheetContentVariants = cva(
  `fixed z-[70] flex flex-col gap-0 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg outline-none transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 ${sheetMotion}`,
  {
    variants: {
      variant: {
        floating: '',
        flush: '',
      },
      side: {
        top: '',
        right: '',
        bottom: '',
        left: '',
      },
    },
    compoundVariants: [
      {
        variant: 'floating',
        side: 'right',
        class: `${floatingPanel} inset-y-4 right-4 left-auto`,
      },
      {
        variant: 'floating',
        side: 'left',
        class: `${floatingPanel} inset-y-4 left-4 right-auto`,
      },
      {
        variant: 'floating',
        side: 'top',
        class: `${floatingHorizontal} top-4 bottom-auto`,
      },
      {
        variant: 'floating',
        side: 'bottom',
        class: `${floatingHorizontal} bottom-4 top-auto`,
      },
      {
        variant: 'flush',
        side: 'right',
        class:
          'inset-y-0 right-0 h-full w-full border-l sm:max-w-lg data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-full data-[side=right]:sm:max-w-lg',
      },
      {
        variant: 'flush',
        side: 'left',
        class:
          'inset-y-0 left-0 h-full w-full border-r sm:max-w-lg data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-full data-[side=left]:sm:max-w-lg',
      },
      {
        variant: 'flush',
        side: 'top',
        class: 'inset-x-0 top-0 h-auto border-b',
      },
      {
        variant: 'flush',
        side: 'bottom',
        class: 'inset-x-0 bottom-0 h-auto border-t',
      },
    ],
    defaultVariants: {
      variant: 'floating',
      side: 'right',
    },
  },
);

export type SheetContentVariants = VariantProps<typeof sheetContentVariants>;
