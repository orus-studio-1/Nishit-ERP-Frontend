'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTooltips } from '@/contexts/TooltipContext';
import { tipForLabel } from '@/lib/tooltips';

/**
 * One tooltip for the whole website.
 *
 * Instead of wrapping hundreds of controls, this listens once on the document and shows a styled
 * tooltip for whatever the pointer (or keyboard focus) is on. Text comes from, in order:
 *   1. data-tip="..."            explicit text (Button `tooltip` prop, <Tip>, or written by hand)
 *   2. title="..."               existing native hints, restyled (the browser's own tooltip is suppressed)
 *   3. aria-label="..."          on icon-only controls
 *   4. the tooltip dictionary    common button labels such as Save, Submit, Export (src/lib/tooltips.ts)
 * data-tip="" or data-tip-off on an element (or any parent) turns tooltips off for it.
 * data-tip-side="right|bottom|left|top" picks the side (default: top, flipping when there is no room).
 *
 * Nothing is added to the page layout: the tooltip lives in a fixed-position portal. When tooltips
 * are switched off in General Settings this component does nothing at all.
 */

const CANDIDATES = '[data-tip],[title],[data-tip-title],button,a[href],[role="button"],[role="tab"],[role="menuitem"],[role="switch"],summary';
const SHOW_DELAY = 450;
const QUICK_DELAY = 80; // moving straight from one control to the next
const GAP = 8;
const EDGE = 8;

type Side = 'top' | 'bottom' | 'left' | 'right';
type Active = { el: HTMLElement; text: string; side: Side; id: string };

function visibleText(el: HTMLElement) {
  return (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
}

/** Tooltip text for one element, or null. */
function tipFor(el: HTMLElement): string | null {
  if (el.closest('[data-tip-off]')) return null;
  if (el.hasAttribute('data-tip')) return (el.getAttribute('data-tip') || '').trim() || null;
  const title = (el.getAttribute('data-tip-title') || el.getAttribute('title') || '').trim();
  if (title) return title;
  const tag = el.tagName;
  const text = visibleText(el);
  const aria = (el.getAttribute('aria-label') || '').trim();
  if (!text && aria) return aria; // icon-only control
  // Links show names and navigation; only buttons-like controls get dictionary hints.
  if (tag === 'A') return null;
  return tipForLabel(text || aria);
}

/** Closest element (from the event target upwards) that has something to say. */
function findTarget(start: EventTarget | null): { el: HTMLElement; text: string } | null {
  let node = start instanceof Element ? start.closest<HTMLElement>(CANDIDATES) : null;
  for (let depth = 0; node && depth < 4; depth++) {
    const text = tipFor(node);
    if (text) return { el: node, text };
    node = node.parentElement?.closest<HTMLElement>(CANDIDATES) || null;
  }
  return null;
}

function sideOf(el: HTMLElement): Side {
  const side = el.getAttribute('data-tip-side') || el.closest('[data-tip-side]')?.getAttribute('data-tip-side');
  return side === 'bottom' || side === 'left' || side === 'right' ? side : 'top';
}

let counter = 0;

export function TooltipLayer() {
  const { enabled } = useTooltips();
  const [active, setActive] = useState<Active | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const arrowRef = useRef<HTMLSpanElement | null>(null);
  const activeRef = useRef<Active | null>(null);
  const pendingRef = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastHide = useRef(0);

  /** Puts back the native title and aria attributes the tooltip borrowed. */
  const release = useCallback((current: Active | null) => {
    if (!current) return;
    const { el, id } = current;
    const stashed = el.getAttribute('data-tip-title');
    if (stashed !== null) { el.setAttribute('title', stashed); el.removeAttribute('data-tip-title'); }
    if (el.getAttribute('aria-describedby') === id) el.removeAttribute('aria-describedby');
  }, []);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    pendingRef.current = null;
    if (activeRef.current) {
      release(activeRef.current);
      activeRef.current = null;
      lastHide.current = Date.now();
      setActive(null);
    }
  }, [release]);

  const show = useCallback((el: HTMLElement, text: string) => {
    release(activeRef.current);
    const id = `erp-tip-${++counter}`;
    // Stop the browser from showing its own tooltip on top of ours.
    const title = el.getAttribute('title');
    if (title !== null) { el.setAttribute('data-tip-title', title); el.removeAttribute('title'); }
    if (!el.hasAttribute('aria-describedby')) el.setAttribute('aria-describedby', id);
    const next = { el, text, side: sideOf(el), id };
    activeRef.current = next;
    setActive(next);
  }, [release]);

  const schedule = useCallback((el: HTMLElement, text: string) => {
    if (activeRef.current?.el === el || pendingRef.current === el) return;
    clearTimeout(timer.current);
    pendingRef.current = el;
    const quick = activeRef.current || Date.now() - lastHide.current < 300;
    timer.current = setTimeout(() => {
      pendingRef.current = null;
      if (el.isConnected) show(el, text);
    }, quick ? QUICK_DELAY : SHOW_DELAY);
  }, [show]);

  useEffect(() => {
    if (!enabled) {
      const timeout = setTimeout(hide, 0);
      return () => clearTimeout(timeout);
    }

    const onOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const found = findTarget(event.target);
      if (!found) {
        if (activeRef.current && !activeRef.current.el.contains(event.target as Node)) hide();
        else if (!activeRef.current) { clearTimeout(timer.current); pendingRef.current = null; }
        return;
      }
      schedule(found.el, found.text);
    };
    const onOut = (event: PointerEvent) => {
      const to = event.relatedTarget as Node | null;
      const current = activeRef.current?.el || pendingRef.current;
      if (current && (!to || !current.contains(to))) hide();
    };
    const onFocusIn = (event: FocusEvent) => {
      const el = event.target as HTMLElement;
      let keyboard = false;
      try { keyboard = el.matches(':focus-visible'); } catch { keyboard = false; }
      if (!keyboard) return;
      const found = findTarget(el);
      if (found) schedule(found.el, found.text);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };

    document.addEventListener('pointerover', onOver, true);
    document.addEventListener('pointerout', onOut, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', hide, true);
    document.addEventListener('pointerdown', hide, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    window.addEventListener('blur', hide);
    return () => {
      document.removeEventListener('pointerover', onOver, true);
      document.removeEventListener('pointerout', onOut, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', hide, true);
      document.removeEventListener('pointerdown', hide, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
      window.removeEventListener('blur', hide);
      hide();
    };
  }, [enabled, hide, schedule]);

  // Hide if the control disappears (dialog closed, row removed) while its tooltip is showing.
  useEffect(() => {
    if (!active) return;
    const check = setInterval(() => { if (!active.el.isConnected) hide(); }, 250);
    return () => clearInterval(check);
  }, [active, hide]);

  // Place the tooltip next to its control, flipping and clamping so it stays on screen.
  // Written straight to the element (no React state), then faded in.
  useLayoutEffect(() => {
    const tip = tipRef.current, arrowEl = arrowRef.current;
    if (!active || !tip || !arrowEl) return;
    const r = active.el.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    let side = active.side;
    if (side === 'top' && r.top - t.height - GAP < EDGE) side = 'bottom';
    else if (side === 'bottom' && r.bottom + t.height + GAP > vh - EDGE) side = 'top';
    else if (side === 'right' && r.right + t.width + GAP > vw - EDGE) side = 'left';
    else if (side === 'left' && r.left - t.width - GAP < EDGE) side = 'right';
    let top: number, left: number, arrow: number;
    if (side === 'top' || side === 'bottom') {
      top = side === 'top' ? r.top - t.height - GAP : r.bottom + GAP;
      left = Math.min(Math.max(r.left + r.width / 2 - t.width / 2, EDGE), vw - t.width - EDGE);
      arrow = Math.min(Math.max(r.left + r.width / 2 - left, 10), t.width - 10);
    } else {
      left = side === 'right' ? r.right + GAP : r.left - t.width - GAP;
      top = Math.min(Math.max(r.top + r.height / 2 - t.height / 2, EDGE), vh - t.height - EDGE);
      arrow = Math.min(Math.max(r.top + r.height / 2 - top, 8), t.height - 8);
    }
    tip.style.top = `${Math.round(top)}px`;
    tip.style.left = `${Math.round(left)}px`;
    arrowEl.style.cssText = side === 'top' ? `left:${arrow - 4}px;bottom:-4px`
      : side === 'bottom' ? `left:${arrow - 4}px;top:-4px`
        : side === 'right' ? `top:${arrow - 4}px;left:-4px` : `top:${arrow - 4}px;right:-4px`;
    const frame = requestAnimationFrame(() => { tip.style.opacity = '1'; tip.style.transform = 'scale(1)'; });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  if (!enabled || !active || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={tipRef}
      id={active.id}
      role="tooltip"
      key={active.id}
      style={{ top: -9999, left: -9999, opacity: 0, transform: 'scale(0.96)' }}
      className="pointer-events-none fixed z-[9999] max-w-[280px] whitespace-pre-line break-words rounded-md bg-[#1f2937] px-2.5 py-1.5 text-xs font-medium leading-snug text-white shadow-lg shadow-black/15 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none"
    >
      {active.text}
      <span ref={arrowRef} aria-hidden className="absolute h-2 w-2 rotate-45 bg-[#1f2937]" />
    </div>,
    document.body,
  );
}
