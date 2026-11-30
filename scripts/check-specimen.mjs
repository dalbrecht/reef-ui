// SPDX-License-Identifier: AGPL-3.0-or-later
// Gantry gate: specimen palette, nav chevron, focus ring and badge text.
// Prints one JSON object (same protocol as xenia/scripts/check-ui-contract.py).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  paletteErrors, navChevronErrors, focusVisibleErrors, badgeTextErrors, FIXTURES,
} from './specimen-rules.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CSS_FILE = 'specimen/specimen.css';
const HTML_FILE = 'specimen/index.html';
const css = readFileSync(join(ROOT, CSS_FILE), 'utf8');
const html = readFileSync(join(ROOT, HTML_FILE), 'utf8');

const count = (re, text) => (text.match(re) || []).length;
const checks = [
  { id: 'palette', fn: paletteErrors, fixture: FIXTURES.palette, file: CSS_FILE, input: css,
    scanned: count(/var\(--/g, css) },
  { id: 'nav-chevron', fn: navChevronErrors, fixture: FIXTURES.navChevron, file: CSS_FILE, input: css,
    scanned: count(/\.nav-item/g, css) },
  { id: 'focus-visible', fn: focusVisibleErrors, fixture: FIXTURES.focusVisible, file: CSS_FILE, input: css,
    scanned: count(/:focus/g, css) },
  { id: 'badge-text', fn: badgeTextErrors, fixture: FIXTURES.badgeText, file: HTML_FILE, input: html,
    scanned: count(/class\s*=\s*["'][^"']*\bbadge\b/g, html) },
];

const findings = [];
let flagged = 0;
let ignored = 0;
for (const c of checks) {
  for (const message of c.fn(c.input)) findings.push({ file: c.file, message: `[${c.id}] ${message}` });
  // Self-test: bad fixture must be flagged, clean fixture must pass.
  if (c.fn(c.fixture.bad).length > 0) flagged += 1;
  if (c.fn(c.fixture.clean).length === 0) ignored += 1;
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
