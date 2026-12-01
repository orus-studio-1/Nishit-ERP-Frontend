import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';

/**
 * Gives any single element a tooltip (badges, icons, headings, table cells):
 *   <Tip content="Stock held back for sales orders"><span>Reserved</span></Tip>
 * Buttons can use the `tooltip` prop instead. Use "\n" for a second line when one line is not enough.
 */
export function Tip({ content, side, children }: { content: string | null | undefined; side?: 'top' | 'bottom' | 'left' | 'right'; children: React.ReactElement }) {
  if (!content) return children;
  return <Slot data-tip={content} data-tip-side={side}>{children}</Slot>;
}
