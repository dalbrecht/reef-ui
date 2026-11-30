// SPDX-License-Identifier: AGPL-3.0-or-later
// Pure detectors for the specimen gate. Each takes source text and returns
// string[] of finding messages (empty = clean).

// Every interactive selector the specimen renders. This list must grow with the
// specimen: a new interactive component needs its selector added here.
export const INTERACTIVE = ['.button', '.nav-item', '.field-input', '.toast-action'];
const SELECTED = '.nav-item[aria-current="page"]';
// Normalised form of SELECTED: attribute selectors lose quotes and inner whitespace.
const SELECTED_TOKEN = '.nav-item[aria-current=page]';

// CSS named colours (CSS Color 4). Keywords transparent, currentColor, inherit,
// initial and unset are allowed and deliberately absent.
const NAMED = ('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue '
  + 'blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson '
  + 'cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta '
  + 'darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray '
  + 'darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick '
  + 'floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey '
  + 'honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon '
  + 'lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink '
  + 'lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow '
  + 'lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple '
  + 'mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue '
  + 'mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid '
  + 'palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum '
  + 'powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen '
  + 'seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal '
  + 'thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' ');

const COLOUR = new RegExp('#[0-9a-f]{3,8}\\b'
  + '|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\('
  + `|(?<![-\\w#.])(?:${NAMED.join('|')})(?![-\\w(])`, 'gi');

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

// Attribute selectors compare equal regardless of quotes and inner whitespace.
export function normaliseSelector(sel) {
  return sel.replace(/\[([^\]]*)\]/g, (_, inner) => `[${inner.replace(/["'\s]/g, '')}]`)
    .replace(/\s+/g, ' ').trim();
}

// Parse `selector { declarations }` blocks; @media/@supports wrappers are unwrapped.
// `!important` is dropped from values so detectors see the bare value.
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
        const value = d.slice(i + 1).replace(/\s*!\s*important\s*$/i, '').trim();
        return { prop: d.slice(0, i).trim().toLowerCase(), value };
      });
    for (const sel of selector.split(',').map((s) => s.trim()).filter(Boolean)) {
      rules.push({ selector: normaliseSelector(sel), decls });
    }
  }
  return rules;
}

export function paletteErrors(css) {
  const out = [];
  for (const r of parseRules(css)) {
    for (const d of r.decls) {
      const value = d.value.replace(/"[^"]*"|'[^']*'/g, '""'); // strings are not colours
      for (const hit of value.matchAll(COLOUR)) {
        out.push(`Use a role token instead of colour literal ${hit[0]} (${r.selector})`);
      }
    }
  }
  return out;
}

// Inline `style="…"` attributes are declarations too.
export function paletteInlineErrors(html) {
  const out = [];
  for (const m of html.matchAll(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    out.push(...paletteErrors(`[style]{${m[1] ?? m[2]}}`));
  }
  return out;
}

const PSEUDO = /::?(before|after)\b/;

export function navChevronErrors(css) {
  const rules = parseRules(css).filter((r) => r.selector.includes(SELECTED_TOKEN));
  const out = [];
  const after = [];
  for (const r of rules) {
    const pseudo = PSEUDO.exec(r.selector.slice(r.selector.indexOf(SELECTED_TOKEN)));
    if (pseudo) {
      if (pseudo[1] === 'before') {
        out.push(`${r.selector} must not exist (the only selection mark is the ::after chevron)`);
      } else {
        after.push(r);
      }
      for (const d of r.decls) {
        if (d.prop === 'left' || d.prop === 'inset-inline-start') {
          out.push(`${r.selector} must not be positioned on the left (${d.prop})`);
        }
      }
      continue;
    }
    const focus = r.selector.includes(':focus-visible');
    for (const d of r.decls) {
      const edge = (d.prop.startsWith('border') && d.prop !== 'border-radius')
        || d.prop === 'box-shadow'
        || (d.prop.startsWith('outline') && !focus)
        || ((d.prop === 'background' || d.prop === 'background-image') && /gradient/i.test(d.value));
      if (edge) {
        out.push(`${r.selector} must not use ${d.prop} (selection marker is a right chevron, not an edge bar)`);
      }
    }
  }
  if (!after.length) {
    out.push(`${SELECTED}::after chevron rule is missing`);
    return out;
  }
  // Cascade every matching ::after rule in source order: a later declaration wins.
  const final = new Map();
  for (const r of after) for (const d of r.decls) final.set(d.prop, d.value);
  const right = final.get('right') ?? final.get('inset-inline-end');
  if (!right || /^auto$/i.test(right)) {
    out.push(`${SELECTED}::after must be positioned with right or inset-inline-end`);
  }
  if (![...final.values()].some((v) => v.includes('var(--accent)'))) {
    out.push(`${SELECTED}::after must use var(--accent)`);
  }
  return out;
}

const ZERO = /^0(?:px|rem|em)?(?![\w.%])/i;
function removesOutline(d) {
  if (d.prop === 'outline') return /^none\b/i.test(d.value) || ZERO.test(d.value);
  if (d.prop === 'outline-style') return /^(none|hidden)\b/i.test(d.value);
  if (d.prop === 'outline-width') return ZERO.test(d.value);
  if (d.prop === 'outline-color') return /^transparent\b/i.test(d.value);
  return false;
}

const OFFSET = /var\(--(focus-offset|border-width)\)/;

export function focusVisibleErrors(css) {
  const rules = parseRules(css);
  const out = [];
  for (const sel of INTERACTIVE) {
    const own = rules.filter((r) => r.selector === `${sel}:focus-visible`);
    const ok = own.some((r) => r.decls.some((d) => d.prop === 'outline' && d.value.includes('var(--focus-ring)')));
    if (!ok) out.push(`${sel}:focus-visible must declare an outline using var(--focus-ring)`);
    const offsets = own.flatMap((r) => r.decls.filter((d) => d.prop === 'outline-offset'));
    if (!offsets.length || offsets.some((d) => !OFFSET.test(d.value))) {
      out.push(`${sel}:focus-visible must declare outline-offset using var(--focus-offset) or var(--border-width)`);
    }
  }
  for (const r of rules) {
    if (/:focus:not\(:focus-visible\)/.test(r.selector)) continue;
    for (const d of r.decls) {
      if (removesOutline(d)) out.push(`${r.selector} removes the focus outline (${d.prop}: ${d.value})`);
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
  .map((s) => `${s}:focus-visible{outline:var(--focus-width) solid var(--focus-ring);outline-offset:var(--focus-offset)}`)
  .join('\n');
const CHEVRON = `${SELECTED}::after{right:8px;border-color:var(--accent)}`;

// Each check's `bad` list holds one fixture per bypass the gate must catch.
export const FIXTURES = {
  palette: {
    bad: ['.a{color:#fff}', '.a{color:red}', '.a{color:RGB(1, 2, 3)}', '.a{color:lab(50% 40 59)}',
      '.a{color:lch(52% 72 50)}', '.a{color:oklab(0.6 0.1 0.1)}', '.a{color:hwb(12 50% 0%)}',
      '.a{color:color(display-p3 1 0 0)}'],
    clean: '#abc{color:var(--ink);background:transparent;border-color:currentColor}',
  },
  paletteInline: {
    bad: ['<span style="background: red"></span>', "<span style='color:#fff'></span>"],
    clean: '<span id="red" style="background: var(--canvas)"></span>',
  },
  navChevron: {
    bad: [
      `${SELECTED}{box-shadow:inset 2px 0 0 var(--accent)}\n${SELECTED}::after{left:6px;border-color:var(--accent)}`,
      `${SELECTED}{border-right:2px solid var(--accent)}${CHEVRON}`,
      `${SELECTED}{border-inline-end:2px solid var(--accent)}${CHEVRON}`,
      `${SELECTED}{border-left-width:2px}${CHEVRON}`,
      `${SELECTED}{border-left-color:var(--accent)}${CHEVRON}`,
      `${SELECTED}::before{content:"";width:2px;background:var(--accent)}${CHEVRON}`,
      `${SELECTED}{background:linear-gradient(90deg,var(--accent) 2px,transparent 2px)}${CHEVRON}`,
      `${SELECTED}{background-image:linear-gradient(var(--accent),var(--accent))}${CHEVRON}`,
      `.nav ${SELECTED}{box-shadow:inset 2px 0 0 var(--accent)}${CHEVRON}`,
      `.nav-item[aria-current=page]{box-shadow:inset 2px 0 0 var(--accent)}${CHEVRON}`,
      `${CHEVRON}${SELECTED}::after{left:6px}`,
      `${SELECTED}{outline:2px solid var(--accent)}${CHEVRON}`,
    ],
    clean: `${SELECTED}{background:var(--surface-selected)}\n${CHEVRON}`,
  },
  focusVisible: {
    bad: ['.button:focus{outline:none}', '.button:focus{outline:none!important}', '.button:focus{outline:0px}',
      '.button:focus{outline-style:none}', '.button:focus{outline-style:hidden}',
      '.button:focus{outline-width:0}', '.button:focus{outline-color:transparent}',
      FOCUS_CLEAN.replace('outline-offset:var(--focus-offset)', 'outline-offset:4px')],
    clean: FOCUS_CLEAN,
  },
  badgeText: { bad: ['<span class="badge t"></span>'], clean: '<span class="badge t">idle</span>' },
};
