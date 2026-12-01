'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/** Accessible on/off switch in the app's blue. */
export function Switch({ checked, onCheckedChange, id, disabled, className, ...rest }: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id?: string;
  disabled?: boolean;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'onClick'>) {
  return (
    <button
      type="button"
      role="switch"
      id={id}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2490ef]/25 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-[#2490ef]' : 'bg-[#d9d4cc]',
        className,
      )}
      {...rest}
    >
      <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
    </button>
  );
}
