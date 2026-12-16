// The page-view counter's rules: live host only, never with Global Privacy
// Control or the footer switch off.
// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allowed, GA_ID, HOST, KEY } from '../web/analytics.js';

test('loads on the live host with nothing set', () => {
  assert.equal(allowed({ hostname: HOST, gpc: undefined, stored: null }), true);
});

test('never loads off the live host', () => {
  for (const hostname of ['localhost', '127.0.0.1', 'gemivnet.github.io', 'www.irl2fa.com', 'irl2fa.com.evil.test']) {
    assert.equal(allowed({ hostname, gpc: undefined, stored: null }), false, hostname);
  }
});

test('never loads with Global Privacy Control', () => {
  assert.equal(allowed({ hostname: HOST, gpc: true, stored: null }), false);
});

test('never loads when switched off in the footer', () => {
  assert.equal(allowed({ hostname: HOST, gpc: false, stored: 'off' }), false);
});

test('the measurement ID is a real GA4 ID', () => {
  assert.match(GA_ID, /^G-[A-Z0-9]{6,}$/);
  assert.notEqual(GA_ID, 'G-PENDING');
});

test('the page has the footer switch and loads the counter', () => {
  const html = readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
  assert.match(html, /<script type="module" src="analytics\.js"><\/script>/);
  assert.match(html, /id="optout"/);
  assert.match(html, /id="optout-btn"/);
  assert.equal(KEY, 'irl2fa-analytics');
});
