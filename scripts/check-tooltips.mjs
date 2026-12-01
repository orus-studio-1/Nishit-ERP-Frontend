#!/usr/bin/env node
/**
 * Tooltip check: keeps tooltips part of everyday development.
 *
 *   npm run check:tooltips              summary; fails (exit 1) on errors
 *   npm run check:tooltips -- --list    also lists every button that relies on no tooltip
 *
 * Errors (must fix):
 *   - an icon-only <Button>, <button> or <Link>/<a> with no tooltip, aria-label, title or data-tip
 *   - a sidebar route (sidebarNav.ts) or module group without an entry in NAV_TIPS / GROUP_TIPS
 * Notes (review):
 *   - a button whose label has no dictionary entry in src/lib/tooltips.ts and no explicit tooltip.
 *     Fine when the label already says everything ("Yes", a person's name); otherwise add a tooltip.
 *
 * See docs/TOOLTIPS.md.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { NAV_TIPS, GROUP_TIPS, tipForLabel, isSelfExplanatory, normalizeLabel } = await import(pathToFileURL(join(root, 'src/lib/tooltips.ts')).href);
const listNotes = process.argv.includes('--list');

const errors = [];
const notes = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith('.tsx')) out.push(full);
  }
  return out;
}

const lineOf = (src, index) => src.slice(0, index).split('\n').length;

/** Index just after the '>' that closes the opening tag starting at `start`, skipping {...} and quoted text. */
function endOfOpeningTag(src, start) {
  let depth = 0, quote = null;
  for (let i = start; i < src.length; i++) {
    const c = src[i];
    if (quote) { if (c === quote && src[i - 1] !== '\\') quote = null; continue; }
    if (c === '"' || c === "'" || c === '`') { if (depth > 0 || c !== '`') quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return { end: i + 1, selfClosing: src[i - 1] === '/' };
  }
  return { end: src.length, selfClosing: true };
}

/** Text between <Tag ...> and its matching </Tag>. */
function children(src, from, tag) {
  const open = new RegExp(`<${tag}[\\s>/]`, 'g');
  const close = `</${tag}>`;
  let depth = 1, i = from;
  while (depth > 0) {
    const nextClose = src.indexOf(close, i);
    if (nextClose < 0) return src.slice(from);
    open.lastIndex = i;
    const nextOpen = open.exec(src);
    if (nextOpen && nextOpen.index < nextClose) { depth++; i = nextOpen.index + tag.length + 1; continue; }
    depth--;
    if (depth === 0) return src.slice(from, nextClose);
    i = nextClose + close.length;
  }
  return '';
}

/** Visible label: plain JSX text plus string literals inside {expressions}. */
function labelsOf(inner) {
  const literals = [...inner.matchAll(/\{[^{}]*\}/g)].flatMap((m) => [...m[0].matchAll(/'([^']+)'|"([^"]+)"|`([^`$]+)`/g)].map((x) => x[1] || x[2] || x[3]));
  const plain = inner.replace(/\{[^{}]*\}/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  // Words only; drop Tailwind class strings and symbols picked up from child attributes.
  const words = literals.filter((l) => /[A-Za-z]/.test(l) && !/(^|\s)(h|w|px|py|mt|mb|ml|mr|p|m|rounded|bg|text|flex|inline|gap|border|shadow|opacity|translate)-/.test(l) && !/^[A-Z_]+$/.test(l));
  // A label rendered from data ({lead.title}, {action.label}) cannot be checked statically.
  const code = inner.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/<[A-Za-z][^>]*>/g, ' ');
  const dynamic = /\{[^}]*[A-Za-z_$][^}]*\}/.test(code) && !words.length;
  return { plain: /[{}=]/.test(plain) ? '' : plain, literals: words, dynamic };
}

// A spread ({...props}) may carry the tooltip from the caller, as in reusable components.
const HAS_TIP = /\b(tooltip|aria-label|title|data-tip)\s*=|\{\s*\.\.\.\w+\s*\}/;

for (const file of walk(join(root, 'src'))) {
  const src = readFileSync(file, 'utf8');
  const rel = relative(root, file).replace(/\\/g, '/');
  const tags = /<(Button|button|Link|a)(?=[\s>])/g;
  let m;
  while ((m = tags.exec(src))) {
    const tag = m[1];
    const { end, selfClosing } = endOfOpeningTag(src, m.index);
    const attrs = src.slice(m.index, end);
    if (tag === 'a' && !/\bhref\s*=/.test(attrs)) continue;
    if (/\basChild\b/.test(attrs) || /data-tip-off/.test(attrs)) continue;
    const explicit = HAS_TIP.test(attrs);
    const inner = selfClosing ? '' : children(src, end, tag);
    const { plain, literals, dynamic } = labelsOf(inner);
    const where = `${rel}:${lineOf(src, m.index)}`;
    // A symbol such as "×" or "+" says nothing to a screen reader or a new user: treat it as icon-only.
    const meaningless = !dynamic && [plain, ...literals].every((label) => !normalizeLabel(label));
    if (meaningless && !explicit) {
      errors.push(`${where}  icon-only <${tag}> needs a tooltip (tooltip="..." or aria-label="...")`);
      continue;
    }
    if (explicit || tag === 'Link' || tag === 'a' || dynamic) continue;
    const candidates = [plain, ...literals].filter(Boolean);
    if (!candidates.some((label) => tipForLabel(label) || isSelfExplanatory(label))) notes.push(`${where}  "${(plain || literals[0] || '').slice(0, 50)}"`);
  }
}

// Every sidebar route and group must have tooltip text.
const nav = readFileSync(join(root, 'src/components/layout/sidebarNav.ts'), 'utf8');
for (const [, href] of nav.matchAll(/href:\s*'([^']+)'/g)) if (!NAV_TIPS[href]) errors.push(`sidebarNav.ts  route ${href} has no NAV_TIPS entry in src/lib/tooltips.ts`);
for (const [, label] of nav.matchAll(/label:\s*'([^']+)',\s*icon:[^,}]+,\s*\n?\s*children/g)) if (!GROUP_TIPS[label]) errors.push(`sidebarNav.ts  group "${label}" has no GROUP_TIPS entry`);

if (errors.length) {
  console.log(`\n✖ ${errors.length} tooltip problem(s):`);
  for (const e of errors) console.log(`  ${e}`);
}
console.log(`\n${errors.length ? '✖' : '✔'} Tooltip check: ${errors.length} error(s), ${notes.length} button(s) with a label not in the tooltip dictionary${listNotes ? ':' : ' (run with --list to see them)'}`);
if (listNotes) for (const n of notes) console.log(`  · ${n}`);
process.exit(errors.length ? 1 : 0);
