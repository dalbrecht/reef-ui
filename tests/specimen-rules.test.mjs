// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  paletteErrors, navChevronErrors, focusVisibleErrors, badgeTextErrors, FIXTURES,
} from '../scripts/specimen-rules.mjs';

test('paletteErrors flags colour literals in declarations only', () => {
  assert.equal(paletteErrors('.a{color:#fff}').length, 1);
  assert.equal(paletteErrors('#abc{color:var(--ink)}').length, 0);
});

test('navChevronErrors rejects an edge bar on the selected item', () => {
  const bad = '.nav-item[aria-current="page"]{box-shadow:inset 2px 0 0 var(--accent)}';
  assert.ok(navChevronErrors(bad).length >= 1);
});

test('navChevronErrors rejects a chevron positioned on the left', () => {
  const bad = '.nav-item[aria-current="page"]{background:var(--surface-selected)}'
    + '.nav-item[aria-current="page"]::after{left:6px;border-color:var(--accent)}';
  assert.ok(navChevronErrors(bad).length >= 1);
});

test('navChevronErrors accepts a right-hand accent chevron', () => {
  const clean = '.nav-item[aria-current="page"]{background:var(--surface-selected)}'
    + '.nav-item[aria-current="page"]::after{right:8px;border-color:var(--accent)}';
  assert.equal(navChevronErrors(clean).length, 0);
});

test('focusVisibleErrors rejects removed focus outlines', () => {
  assert.ok(focusVisibleErrors('.button:focus{outline:none}').length >= 1);
});

test('focusVisibleErrors accepts focus-visible rings on every control', () => {
  const css = ['.button', '.nav-item', '.field-input', '.toast-action']
    .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring)}`).join('\n');
  assert.equal(focusVisibleErrors(css).length, 0);
});

test('badgeTextErrors requires text in every badge', () => {
  assert.equal(badgeTextErrors('<span class="badge t"></span>').length, 1);
  assert.equal(badgeTextErrors('<span class="badge t">idle</span>').length, 0);
});

test('FIXTURES are exported for the gate self-test', () => {
  for (const k of ['palette', 'navChevron', 'focusVisible', 'badgeText']) {
    assert.ok(FIXTURES[k].bad && FIXTURES[k].clean);
  }
});
