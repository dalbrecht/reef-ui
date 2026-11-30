// SPDX-License-Identifier: AGPL-3.0-or-later
// Gantry gate: specimen palette, nav chevron, focus ring and badge text.
// Prints one JSON object (same protocol as xenia/scripts/check-ui-contract.py).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  paletteErrors, paletteInlineErrors, navChevronErrors, focusVisibleErrors, badgeTextErrors, FIXTURES,
} from './specimen-rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS_FILE = 'specimen/specimen.css';
const HTML_FILE = 'specimen/index.html';
const css = readFileSync(join(ROOT, CSS_FILE), 'utf8');
const html = readFileSync(join(ROOT, HTML_FILE), 'utf8');

const count = (re, text) => (text.match(re) || []).length;
// Each check runs one or more sources; each source self-tests its own fixtures.
const checks = [
  { id: 'palette', scanned: count(/var\(--/g, css) + count(/\bstyle\s*=/g, html), sources: [
    { fn: paletteErrors, fixture: FIXTURES.palette, file: CSS_FILE, input: css },
    { fn: paletteInlineErrors, fixture: FIXTURES.paletteInline, file: HTML_FILE, input: html },
  ] },
  { id: 'nav-chevron', scanned: count(/\.nav-item/g, css), sources: [
    { fn: navChevronErrors, fixture: FIXTURES.navChevron, file: CSS_FILE, input: css },
  ] },
  { id: 'focus-visible', scanned: count(/:focus/g, css), sources: [
    { fn: focusVisibleErrors, fixture: FIXTURES.focusVisible, file: CSS_FILE, input: css },
  ] },
  { id: 'badge-text', scanned: count(/class\s*=\s*["'][^"']*\bbadge\b/g, html), sources: [
    { fn: badgeTextErrors, fixture: FIXTURES.badgeText, file: HTML_FILE, input: html },
  ] },
];

const findings = [];
let flagged = 0;
let ignored = 0;
for (const c of checks) {
  for (const s of c.sources) {
    for (const message of s.fn(s.input)) findings.push({ file: s.file, message: `[${c.id}] ${message}` });
  }
  // Self-test: every bad fixture must be flagged, every clean fixture must pass.
  if (c.sources.every((s) => s.fixture.bad.every((bad) => s.fn(bad).length > 0))) flagged += 1;
  if (c.sources.every((s) => s.fn(s.fixture.clean).length === 0)) ignored += 1;
}
const ok = flagged === checks.length && ignored === checks.length;

console.log(JSON.stringify({
  gate: 'specimen',
  checks: checks.map(({ id, scanned }) => ({ id, scanned })),
  selftest: { flagged, ignored, ok },
  scanned: { files: 2, items: checks.reduce((n, c) => n + c.scanned, 0) },
  findings,
}));
process.exit(findings.length || !ok ? 1 : 0);
