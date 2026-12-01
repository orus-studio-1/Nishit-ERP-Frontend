# Tooltips

Every control in Nishit ERP shows a short hint when you hover over it or focus it with the keyboard. Users can switch the hints off in **Settings → General Settings → Preferences → Enable tooltips**. The choice is saved per user on that browser, and tooltips are on by default.

Tooltips are part of the definition of done. **A new button, icon, menu item or page is not finished until it has a tooltip.** `npm run check:tooltips` and the pull-request check enforce this.

## How it works

One component, `TooltipLayer` (`src/components/ui/tooltip-layer.tsx`), is mounted in the dashboard layout. It watches the whole page and shows a styled tooltip for the control under the pointer or keyboard focus. It takes the text from the first of these that exists:

1. `data-tip="..."`: explicit text. The Button `tooltip` prop and the `<Tip>` wrapper set this.
2. `title="..."`: native hints are restyled automatically.
3. `aria-label="..."`: used on icon-only controls.
4. **The dictionary** in `src/lib/tooltips.ts`: a common label such as *Save*, *Submit*, *Export* or *New invoice* gets its hint automatically.

Other parts of the dictionary:
- `NAV_TIPS` covers every sidebar page.
- `GROUP_TIPS` covers every sidebar module.
- `STATUS_TIPS` gives the meaning of each status badge.

## Writing a tooltip

- Say **what the control does**, starting with a verb: "Record goods received against this order".
- Keep it to **one short line** (about 60 characters).
- Add a second line with `\n` **only** when one line can't explain it. For example, Submit: "Post this document to the books\nIt cannot be edited after this; use Amend or Cancel". Never more than 3 lines.
- Use sentence case, with no full stop.
- Don't repeat the label. A tooltip of "Save" on a Save button adds nothing.
- Don't explain obvious things. "Save notes" needs no tooltip.

## Adding one

| Situation | What to do |
|---|---|
| A button whose label is a common action (Save, Delete, Export, New X…) | Nothing; the dictionary covers it |
| A label used on several screens ("Receive and post stock") | Add it to `ACTION_TIPS` in `src/lib/tooltips.ts` |
| A button whose meaning is specific to one screen | `<Button tooltip="Approve the order and email it to the supplier">` |
| An icon-only button | `<Button size="icon" aria-label="Delete rule" tooltip="Delete this rule">` (both are required) |
| Any other element (badge, icon, heading) | `<Tip content="Stock held back for sales orders"><span>Reserved</span></Tip>` |
| A raw element | `data-tip="..."`, plus `data-tip-side="right"` to choose the side |
| A new sidebar page | Add its route to `NAV_TIPS` (the check fails without it) |
| A new status | Add it to `STATUS_TIPS` |
| A metric card | `<StatsCard tip="...">` |
| Turn tooltips off for an area | `data-tip-off` on the container |

## Checking

```bash
npm run check:tooltips           # 0 errors required
npm run check:tooltips -- --list # also lists labels with no tooltip, to review
npm test                         # includes dictionary tests (length, style, every route covered)
```

**Errors (the check fails):**
- an icon-only or symbol-only button or link with no `tooltip`, `aria-label`, `title` or `data-tip`;
- a sidebar route or module without dictionary text.

**Notes (review):** a button label that is neither in the dictionary nor self-explanatory.
