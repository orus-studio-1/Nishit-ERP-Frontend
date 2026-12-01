<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Tooltips are required

Every new or changed button, icon, menu item, status or page must have a short hover tooltip. Read `docs/TOOLTIPS.md` before building UI.
- **Wording:** a verb first, one short line; use a second line only when needed. Text lives in `src/lib/tooltips.ts`, or in a Button `tooltip` prop for screen-specific actions.
- **Icon-only controls:** need both `aria-label` and `tooltip`.
- **New sidebar routes:** need a `NAV_TIPS` entry.
- **New statuses:** need a `STATUS_TIPS` entry.
- **Before finishing:** run `npm run check:tooltips` (0 errors) and `npm test`.
