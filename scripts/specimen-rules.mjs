// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure detectors for the specimen gate. Each takes source text and returns
// string[] of finding messages (empty = clean).

export const INTERACTIVE = ['.button', '.nav-item', '.field-input', '.toast-action'];
const SELECTED = '.nav-item[aria-current="page"]';

const COLOUR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(|(?<![-\w])(?:white|black)(?![-\w])/g;

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

// Parse `selector { declarations }` blocks; @media/@supports wrappers are unwrapped.
export function parseRules(css) {
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(stripComments(css)))) {
    const selector = m[1].trim();
    if (selector.startsWith('@')) continue; // unwrapped at-rule header
    const decls = m[2].split(';').map((d) => d.trim()).filter((d) => d.includes(':'))
      .map((d) => {
        const i = d.indexOf(':');
        return { prop: d.slice(0, i).trim().toLowerCase(), value: d.slice(i + 1).trim() };
      });
    for (const sel of selector.split(',').map((s) => s.trim()).filter(Boolean)) {
      rules.push({ selector: sel.replace(/\s+/g, ' '), decls });
    }
  }
  return rules;
}

export function paletteErrors(css) {
  const out = [];
  for (const r of parseRules(css)) {
    for (const d of r.decls) {
      for (const hit of d.value.matchAll(COLOUR)) {
        out.push(`Use a role token instead of colour literal ${hit[0]} (${r.selector})`);
      }
    }
  }
  return out;
}

export function navChevronErrors(css) {
  const rules = parseRules(css);
  const out = [];
  for (const r of rules.filter((x) => x.selector === SELECTED)) {
    for (const d of r.decls) {
      if (d.prop === 'box-shadow' || d.prop === 'border-left' || d.prop === 'border-inline-start') {
        out.push(`${SELECTED} must not use ${d.prop} (selection marker is a right chevron, not an edge bar)`);
      }
    }
  }
  const after = rules.filter((x) => x.selector === `${SELECTED}::after`);
  if (!after.length) {
    out.push(`${SELECTED}::after chevron rule is missing`);
    return out;
  }
  const decls = after.flatMap((r) => r.decls);
  const props = new Set(decls.map((d) => d.prop));
  if (!(props.has('right') || props.has('inset-inline-end'))) {
    out.push(`${SELECTED}::after must be positioned with right or inset-inline-end`);
  }
  if (props.has('left') || props.has('inset-inline-start')) {
    out.push(`${SELECTED}::after must not be positioned on the left`);
  }
  if (!decls.some((d) => d.value.includes('var(--accent)'))) {
    out.push(`${SELECTED}::after must use var(--accent)`);
  }
  return out;
}

export function focusVisibleErrors(css) {
  const rules = parseRules(css);
  const out = [];
  for (const sel of INTERACTIVE) {
    const ok = rules.some((r) => r.selector === `${sel}:focus-visible`
      && r.decls.some((d) => d.prop === 'outline' && d.value.includes('var(--focus-ring)')));
    if (!ok) out.push(`${sel}:focus-visible must declare an outline using var(--focus-ring)`);
  }
  for (const r of rules) {
    if (/:focus:not\(:focus-visible\)/.test(r.selector)) continue;
    for (const d of r.decls) {
      if (d.prop === 'outline' && /^(none|0)(\s|$)/i.test(d.value)) {
        out.push(`${r.selector} removes the focus outline (outline: ${d.value})`);
      }
    }
  }
  return out;
}

export function badgeTextErrors(html) {
  const out = [];
  const re = /<([a-zA-Z][\w-]*)\b([^>]*)>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) {
    const cls = /\bclass\s*=\s*["']([^"']*)["']/.exec(m[2]);
    if (!cls || !cls[1].split(/\s+/).includes('badge')) continue;
    if (!m[3].replace(/<[^>]*>/g, '').trim()) out.push('A badge must carry visible text, not colour alone');
  }
  return out;
}

const FOCUS_CLEAN = INTERACTIVE
  .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring)}`).join('\n');

export const FIXTURES = {
  palette: { bad: '.a{color:#fff}', clean: '#abc{color:var(--ink)}' },
  navChevron: {
    bad: `${SELECTED}{box-shadow:inset 2px 0 0 var(--accent)}\n${SELECTED}::after{left:6px;border-color:var(--accent)}`,
    clean: `${SELECTED}{background:var(--surface-selected)}\n${SELECTED}::after{right:8px;border-color:var(--accent)}`,
  },
  focusVisible: { bad: '.button:focus{outline:none}', clean: FOCUS_CLEAN },
  badgeText: { bad: '<span class="badge t"></span>', clean: '<span class="badge t">idle</span>' },
};
