// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = () => readFileSync(new URL('../specimen/generated/tokens.css', import.meta.url), 'utf8');

const tones = ['neutral', 'active', 'success', 'attention', 'danger', 'awaiting-you'];
const colourRoles = [
  // Surfaces
  'canvas', 'surface', 'surface-subtle', 'surface-raised', 'surface-selected', 'surface-navigation', 'scrim',
  // Ink
  'ink', 'ink-muted', 'ink-navigation', 'ink-navigation-muted', 'on-accent',
  // Accent
  'accent', 'accent-hover', 'accent-ink',
  // Lines
  'border', 'border-strong', 'focus-ring',
  // Status (18)
  ...tones.flatMap((tone) => ['ink', 'surface', 'border'].map((part) => `status-${tone}-${part}`)),
];
const roles = [
  ...colourRoles,
  // Space
  'space-xs', 'space-sm', 'space-md', 'space-lg', 'space-xl', 'page-inset',
  // Shape
  'radius-small', 'radius-medium', 'radius-large', 'radius-pill', 'border-width', 'focus-width', 'focus-offset',
  // Size
  'control-target', 'control-height',
  // Type
  'font-body', 'font-code', 'text-compact', 'text-small', 'text-body', 'text-title',
  'weight-regular', 'weight-strong', 'weight-heading',
  // Effects
  'elevation-raised', 'elevation-drag', 'opacity-unavailable', 'motion-fast', 'motion-normal',
];

test('declares every reef role', () => {
  const text = css();
  for (const name of roles) {
    assert.match(text, new RegExp(`^\\s*--${name}:`, 'm'), `missing --${name}`);
  }
});

test('dark applies by system setting unless light is forced', () => {
  const text = css();
  const at = text.indexOf('@media (prefers-color-scheme: dark)');
  assert.notEqual(at, -1, 'no prefers-color-scheme: dark media query');
  const block = text.slice(at, text.indexOf('}', text.indexOf('{', at) + 1) + 1);
  assert.ok(block.includes(":root:not([data-appearance='light'])"), 'dark media block does not exclude forced light');
});

test('dark block re-declares every colour role', () => {
  assert.equal(colourRoles.length, 36);
  const text = css();
  const at = text.indexOf('@media (prefers-color-scheme: dark)');
  const block = text.slice(at, text.indexOf('}', at));
  for (const name of colourRoles) {
    assert.match(block, new RegExp(`^\\s*--${name}:`, 'm'), `dark @media block does not re-declare --${name}`);
  }
});

// Spec section 8: the specimen reads every role, colour or not.
test('specimen reads every role', () => {
  const specimen = ['index.html', 'specimen.css']
    .map((f) => readFileSync(new URL(`../specimen/${f}`, import.meta.url), 'utf8')).join('\n');
  for (const name of roles) {
    assert.match(specimen, new RegExp(`var\\(--${name}\\)`), `specimen never reads --${name}`);
  }
});

// Airframe writes the base (light) values to a plain :root block only; forcing
// light works because the dark media block excludes [data-appearance='light'].
test('attribute forces either appearance', () => {
  const text = css();
  assert.ok(text.includes(":root[data-appearance='dark']"), "no :root[data-appearance='dark']");
  const base = text.match(/^:root \{([^}]*)\}/m);
  assert.ok(base, 'no unconditional :root { block');
  assert.match(base[1], /--canvas:/, 'base :root block does not declare light --canvas');
  const media = text.match(/@media \(prefers-color-scheme: dark\) \{\s*([^{]*)\{/);
  assert.ok(media, 'no prefers-color-scheme: dark block');
  assert.ok(media[1].includes(":not([data-appearance='light'])"), 'dark media selector does not exclude forced light');
});
