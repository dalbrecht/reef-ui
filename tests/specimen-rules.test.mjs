// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  paletteErrors, paletteInlineErrors, navChevronErrors, focusVisibleErrors, badgeTextErrors, FIXTURES,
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
    .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring);outline-offset:var(--focus-offset)}`)
    .join('\n');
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

// --- Final-review hardening: every bypass found in review must be flagged. ---
const SEL = '.nav-item[aria-current="page"]';
const CHEVRON = `${SEL}::after{right:8px;border-color:var(--accent)}`;
const navBypasses = {
  'border-right edge bar': `${SEL}{border-right:2px solid var(--accent)}${CHEVRON}`,
  'border-inline-end edge bar': `${SEL}{border-inline-end:2px solid var(--accent)}${CHEVRON}`,
  'border-left-width': `${SEL}{border-left-width:2px}${CHEVRON}`,
  'border-left-color': `${SEL}{border-left-color:var(--accent)}${CHEVRON}`,
  '::before bar': `${SEL}::before{content:"";width:2px;background:var(--accent)}${CHEVRON}`,
  'gradient stripe in background': `${SEL}{background:linear-gradient(90deg,var(--accent) 2px,transparent 2px)}${CHEVRON}`,
  'gradient stripe in background-image': `${SEL}{background-image:linear-gradient(var(--accent),var(--accent))}${CHEVRON}`,
  'descendant selector box-shadow': `.nav ${SEL}{box-shadow:inset 2px 0 0 var(--accent)}${CHEVRON}`,
  'unquoted attribute value': `.nav-item[aria-current=page]{box-shadow:inset 2px 0 0 var(--accent)}${CHEVRON}`,
  'later rule moves ::after left': `${CHEVRON}${SEL}::after{left:6px}`,
  'outline on the selected item': `${SEL}{outline:2px solid var(--accent)}${CHEVRON}`,
};
for (const [name, css] of Object.entries(navBypasses)) {
  test(`navChevronErrors rejects ${name}`, () => {
    assert.ok(navChevronErrors(css).length >= 1, css);
  });
}

test('navChevronErrors allows border-radius and a focus-visible outline on the selected item', () => {
  const css = `${SEL}{background:var(--surface-selected);border-radius:var(--radius-small)}`
    + `${SEL}:focus-visible{outline:var(--focus-width) solid var(--focus-ring)}${CHEVRON}`;
  assert.deepEqual(navChevronErrors(css), []);
});

const ring = (offset) => ['.button', '.nav-item', '.field-input', '.toast-action']
  .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring);outline-offset:${offset}}`)
  .join('\n');
const focusRemovals = {
  'outline:none!important': '.button:focus{outline:none!important}',
  'outline:none !important': '.button:focus{outline:none !important}',
  'outline:0px': '.button:focus{outline:0px}',
  'outline-style:none': '.button:focus{outline-style:none}',
  'outline-style:hidden': '.button:focus{outline-style:hidden}',
  'outline-width:0': '.button:focus{outline-width:0}',
  'outline-width:0px': '.button:focus{outline-width:0px}',
  'outline-color:transparent': '.button:focus{outline-color:transparent}',
};
for (const [name, bad] of Object.entries(focusRemovals)) {
  test(`focusVisibleErrors rejects ${name}`, () => {
    assert.ok(focusVisibleErrors(`${ring('var(--focus-offset)')}\n${bad}`).length >= 1);
  });
}

test('focusVisibleErrors allows removal only under :focus:not(:focus-visible)', () => {
  const css = `${ring('var(--focus-offset)')}\n.button:focus:not(:focus-visible){outline:none}`;
  assert.deepEqual(focusVisibleErrors(css), []);
});

test('focusVisibleErrors requires outline-offset from focus-offset or border-width', () => {
  assert.ok(focusVisibleErrors(ring('4px')).length >= 1, 'literal offset');
  const noOffset = ['.button', '.nav-item', '.field-input', '.toast-action']
    .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring)}`).join('\n');
  assert.ok(focusVisibleErrors(noOffset).length >= 1, 'missing offset');
  assert.deepEqual(focusVisibleErrors(ring('calc(var(--focus-offset) * -1)')), []);
  assert.deepEqual(focusVisibleErrors(ring('var(--border-width)')), []);
});

const paletteLiterals = ['color:red', 'color:Red', 'background:rebeccapurple', 'color:lab(50% 40 59)',
  'color:lch(52% 72 50)', 'color:oklab(0.6 0.1 0.1)', 'color:hwb(12 50% 0%)',
  'color:color(display-p3 1 0 0)', 'color:RGB(1, 2, 3)', 'color:#ABC', 'color:var(--x, tomato)'];
for (const decl of paletteLiterals) {
  test(`paletteErrors flags ${decl}`, () => {
    assert.ok(paletteErrors(`.a{${decl}}`).length >= 1);
  });
}

test('paletteErrors allows keywords, roles and #id selectors', () => {
  const css = '#red{color:currentColor;background:transparent;border-color:inherit}'
    + '.b{color:initial;outline-color:unset;content:"red";font-family:var(--font-body)}';
  assert.deepEqual(paletteErrors(css), []);
});

test('paletteInlineErrors scans style attributes in HTML', () => {
  assert.ok(paletteInlineErrors('<span style="background: red"></span>').length >= 1);
  assert.ok(paletteInlineErrors("<span style='color:#fff'></span>").length >= 1);
  assert.deepEqual(paletteInlineErrors('<span id="red" style="background: var(--canvas)"></span>'), []);
});

test('every bad fixture is flagged and every clean fixture passes', () => {
  const fns = { palette: paletteErrors, paletteInline: paletteInlineErrors, navChevron: navChevronErrors,
    focusVisible: focusVisibleErrors, badgeText: badgeTextErrors };
  for (const [k, fn] of Object.entries(fns)) {
    assert.ok(Array.isArray(FIXTURES[k].bad) && FIXTURES[k].bad.length >= 1, `${k} bad fixtures`);
    for (const bad of FIXTURES[k].bad) assert.ok(fn(bad).length >= 1, `${k} bad fixture not flagged: ${bad}`);
    assert.deepEqual(fn(FIXTURES[k].clean), [], `${k} clean fixture flagged`);
  }
  for (const css of Object.values(navBypasses)) assert.ok(FIXTURES.navChevron.bad.includes(css), css);
});
