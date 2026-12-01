import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { ACTION_TIPS, GROUP_TIPS, NAV_TIPS, isSelfExplanatory, normalizeLabel, tipForLabel, tipForStatus } from './tooltips.ts';

test('finds common actions whatever the casing or decoration', () => {
  assert.strictEqual(tipForLabel('Save'), 'Save your changes');
  assert.strictEqual(tipForLabel('  SAVE  '), 'Save your changes');
  assert.strictEqual(tipForLabel('Export (12)'), ACTION_TIPS.export);
  assert.match(tipForLabel('Submit'), /cannot be edited/);
});

test('builds tips for families of labels', () => {
  assert.strictEqual(tipForLabel('New Invoice'), 'Create a new invoice');
  assert.strictEqual(tipForLabel('Export Report'), 'Download report as a file');
});

test('stays quiet when it has nothing useful to add', () => {
  assert.strictEqual(tipForLabel('Saving...'), null);
  assert.strictEqual(tipForLabel('Acme Traders Pvt Ltd'), null);
  assert.strictEqual(tipForLabel(''), null);
  assert.strictEqual(tipForLabel('12 items'), null);
  assert.ok(isSelfExplanatory('Save Notes'));
  assert.ok(isSelfExplanatory('Submitting...'));
  assert.strictEqual(normalizeLabel('×'), '');
});

test('explains statuses', () => {
  assert.match(tipForStatus('DRAFT'), /edited/);
  assert.match(tipForStatus('closed won'), /won/i);
  assert.strictEqual(tipForStatus('SOMETHING_NEW'), null);
});

test('every sidebar route and group has a tooltip', () => {
  const nav = readFileSync(new URL('../components/layout/sidebarNav.ts', import.meta.url), 'utf8');
  for (const [, href] of nav.matchAll(/href:\s*'([^']+)'/g)) assert.ok(NAV_TIPS[href], `missing NAV_TIPS for ${href}`);
  for (const group of ['Accounting', 'Inventory', 'HR', 'CRM', 'Sales', 'Invoicing', 'Procurement', 'Settings']) assert.ok(GROUP_TIPS[group]);
});

test('tooltips stay short: at most 3 lines of about 80 characters', () => {
  for (const tip of [...Object.values(ACTION_TIPS), ...Object.values(NAV_TIPS)]) {
    const lines = tip.split('\n');
    assert.ok(lines.length <= 3, tip);
    for (const line of lines) assert.ok(line.length <= 80, `too long: ${line}`);
    assert.ok(!/\.$/.test(tip), `no full stop: ${tip}`);
  }
});
