import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

const htmlPath = new URL('../index.html', import.meta.url);
const html = fs.readFileSync(htmlPath, 'utf8');

function loadAppFromHtml(srcHtml, opts = {}) {
  const scripts = Array.from(srcHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi));
  const match = scripts.find((m) => m[1].includes('FaraidApp')) || scripts[scripts.length - 1];
  assert.ok(match, 'Expected inline <script> in index.html');

  const elements = new Map();
  const makeEl = (id = '') => ({
    id,
    value: '0',
    textContent: '',
    innerHTML: '',
    checked: true,
    disabled: false,
    hidden: false,
    open: false,
    tabIndex: 0,
    colSpan: 1,
    dataset: {},
    style: {},
    className: '',
    attrs: {},
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; }
    },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k] || ''; },
    removeAttribute(k) { delete this.attrs[k]; },
    addEventListener() {},
    appendChild() {},
    append() {},
    replaceChildren() {},
    focus() {},
    querySelector() { return makeEl(); },
    querySelectorAll() { return []; }
  });

  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl(id));
    return elements.get(id);
  };

  const sandbox = {
    console,
    Math,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    JSON,
    Intl,
    URLSearchParams,
    encodeURIComponent,
    decodeURIComponent,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout() { return 1; },
    clearTimeout() {},
    matchMedia() {
      return { matches: false, addEventListener() {} };
    },
    getComputedStyle() {
      return { getPropertyValue() { return ''; } };
    },
    navigator: { clipboard: { writeText: async () => {} } },
    location: {
      hash: opts.hash || '',
      href: 'http://localhost/index.html' + (opts.hash || ''),
      pathname: '/index.html',
      search: ''
    },
    history: {
      lastUrl: '',
      replaceState(_s, _t, url) { this.lastUrl = String(url); }
    },
    localStorage: {
      _store: {},
      getItem(k) { return Object.prototype.hasOwnProperty.call(this._store, k) ? this._store[k] : null; },
      setItem(k, v) { this._store[k] = String(v); },
      removeItem(k) { delete this._store[k]; }
    },
    window: null,
    document: {
      title: '',
      activeElement: null,
      documentElement: {
        lang: 'bn',
        dir: 'ltr',
        dataset: {},
        setAttribute(k, v) { this[k] = v; },
        getAttribute(k) { return this[k] || ''; }
      },
      getElementById(id) { return getEl(id); },
      querySelector() { return makeEl(); },
      querySelectorAll() { return []; },
      createElement() { return makeEl(); },
      createElementNS() { return makeEl(); },
      createTextNode(t) { return { textContent: t }; },
      addEventListener() {}
    }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(match[1], sandbox);
  if (opts.withContext) return { app: sandbox.FaraidApp, elements, sandbox };
  return sandbox.FaraidApp;
}

// --- Perceptual Color & Contrast Math (OKLCH -> sRGB -> WCAG 2.x + APCA Lc) ---
function oklchToSrgb(L, C, Hdeg) {
  const hRad = (Hdeg * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;

  const toGamma = (c) => {
    const cl = Math.min(1, Math.max(0, c));
    return cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
  };

  return [toGamma(rLin), toGamma(gLin), toGamma(bLin)];
}

function parseOklch(val) {
  const m = String(val).match(/oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)\s*\)/i);
  assert.ok(m, `Expected oklch() color value, got: ${val}`);
  const L = m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
  const C = parseFloat(m[2]);
  const H = parseFloat(m[3]);
  return { L, C, H, srgb: oklchToSrgb(L, C, H) };
}

function wcagLuminance([r, g, b]) {
  const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function wcagContrast(fgRgb, bgRgb) {
  const l1 = wcagLuminance(fgRgb);
  const l2 = wcagLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function apcaContrast(fgRgb, bgRgb) {
  // Standard APCA-W3 0.0.98G-4g perceptual contrast Lc
  const exp = 2.4;
  const txtY = 0.2126729 * Math.pow(fgRgb[0], exp) + 0.7151522 * Math.pow(fgRgb[1], exp) + 0.0721750 * Math.pow(fgRgb[2], exp);
  const bgY = 0.2126729 * Math.pow(bgRgb[0], exp) + 0.7151522 * Math.pow(bgRgb[1], exp) + 0.0721750 * Math.pow(bgRgb[2], exp);
  const clamp = (y) => (y > 0.022 ? y : y + Math.pow(0.022 - y, 1.414));
  const Ytxt = clamp(txtY);
  const Ybg = clamp(bgY);
  if (Math.abs(Ybg - Ytxt) < 0.0005) return 0;
  let sapc = 0;
  if (Ybg > Ytxt) {
    sapc = (Math.pow(Ybg, 0.56) - Math.pow(Ytxt, 0.57)) * 1.14;
    return sapc < 0.1 ? 0 : (sapc - 0.027) * 100;
  }
  sapc = (Math.pow(Ybg, 0.65) - Math.pow(Ytxt, 0.62)) * 1.14;
  return sapc > -0.1 ? 0 : (sapc + 0.027) * 100;
}

function extractThemeVars(styleCss, selectorRegex) {
  const m = styleCss.match(selectorRegex);
  assert.ok(m, `Selector ${selectorRegex} not found in CSS`);
  const vars = {};
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let tok;
  while ((tok = re.exec(m[1])) !== null) {
    vars[tok[1]] = tok[2].trim();
  }
  return vars;
}

function baseState(overrides = {}) {
  return {
    lang: 'en',
    spouse: 'none',
    wives: 1,
    spouseRadd: false,
    father: false,
    mother: false,
    grandfather: false,
    maternalGrandmother: false,
    paternalGrandmother: false,
    sons: 0,
    daughters: 0,
    grandsons: 0,
    granddaughters: 0,
    brothers: 0,
    sisters: 0,
    consanguineBrothers: 0,
    consanguineSisters: 0,
    uterineSiblings: 0,
    grossEstate: 1200000,
    funeralCost: 0,
    debtAmount: 0,
    wasiyyahAmount: 0,
    capWasiyyah: true,
    ...overrides
  };
}

function byKey(rows, key) {
  return rows.find((r) => r.key === key);
}

function assertFrac(actualFrac, expectedN, expectedD, msg = '') {
  assert.ok(actualFrac, `Missing fraction (${msg})`);
  assert.strictEqual(
    `${actualFrac.n}/${actualFrac.d}`,
    `${expectedN}/${expectedD}`,
    `${msg ? msg + ': ' : ''}expected ${expectedN}/${expectedD}, got ${actualFrac.n}/${actualFrac.d}`
  );
}

describe('FaraidApp exposure & single-file integrity', () => {
  it('exposes FaraidApp on globalThis from a self-contained single HTML file', () => {
    assert.ok(!/<script[^>]+src=/i.test(html), 'index.html must not load external scripts');
    assert.ok(!/<link[^>]+rel=["']stylesheet["'][^>]+href=/i.test(html), 'index.html must not depend on external stylesheets');
    const app = loadAppFromHtml(html);
    assert.ok(app && typeof app.calculateFaraid === 'function', 'FaraidApp.calculateFaraid must be exposed');
    assert.strictEqual(typeof app.calculateDeductions, 'function', 'FaraidApp.calculateDeductions must be exposed');
    assert.strictEqual(typeof app.parseLocalizedNumber, 'function', 'FaraidApp.parseLocalizedNumber must be exposed');
  });

  it('includes full Surah An-Nisa 4:12 maternal siblings clause, a11y tab roles, and disclaimer', () => {
    assert.ok(html.includes('شُرَكَاءُ فِي الثُّلُثِ'), '4:12 Arabic text must include maternal siblings 1/3 clause');
    assert.ok(/role=["']tablist["']/.test(html), 'Main navigation must use role="tablist"');
    assert.ok(/role=["']tabpanel["']/.test(html), 'Tab sections must use role="tabpanel"');
    assert.ok(html.includes('ফতোয়া নয়') || html.includes('ফতোয়া নয়'), 'Inline educational disclaimer must be present in HTML/I18N');
  });
});

describe('Exact Rational Faraid Engine — Immediate Family & Core Fixes', () => {
  it('spouse-only (wife): allocates 1/4 to Wife and 3/4 to Bayt al-Mal so total is 100%', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ spouse: 'wife', wives: 1 }));
    assert.strictEqual(calc.adjustmentType, 'bayt');
    assertFrac(byKey(calc.rows, 'spouse').shareFrac, 1, 4, 'Wife share');
    assertFrac(byKey(calc.rows, 'bayt-al-mal').shareFrac, 3, 4, 'Bayt al-Mal share');
    assertFrac(calc.distributedSum, 1, 1, 'Total distributed');
  });

  it('spouse-only (husband) with optional spouseRadd=true gives 1/1 to Husband', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ spouse: 'husband', spouseRadd: true }));
    assert.strictEqual(calc.adjustmentType, 'spouse_radd');
    assertFrac(byKey(calc.rows, 'spouse').shareFrac, 1, 1, 'Husband share with spouse Radd');
    assert.strictEqual(byKey(calc.rows, 'bayt-al-mal'), undefined);
  });

  it('multiple wives (1..4) share 1/8 equally with exact per-person share 1/24 for 3 wives with children', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ spouse: 'wife', wives: 3, sons: 1 }));
    const wifeRow = byKey(calc.rows, 'spouse');
    assertFrac(wifeRow.shareFrac, 1, 8, '3 wives group share');
    assertFrac(wifeRow.perPersonFrac, 1, 24, 'Each wife individual share');
    assertFrac(byKey(calc.rows, 'sons').shareFrac, 7, 8, 'Son residue share');
  });

  it('does NOT silently drop exhausted Asaba (Istighraq) in exact-100% and Awl cases', () => {
    const app = loadAppFromHtml(html);

    // 1) Hanafi Al-Mushtarakah: Husband (1/2) + Mother (1/6) + 2 Uterine Siblings (1/3) = 6/6 = 1 -> Full Brother exhausted (0/1)
    const mushtarakah = app.calculateFaraid(baseState({
      spouse: 'husband',
      mother: true,
      uterineSiblings: 2,
      brothers: 1
    }));
    const bro1 = byKey(mushtarakah.rows, 'brothers');
    assert.ok(bro1, 'Full Brother must remain visible when fixed shares consume 100%');
    assert.strictEqual(bro1.isExhausted, true);
    assert.strictEqual(bro1.isBlocked, false);
    assertFrac(bro1.shareFrac, 0, 1, 'Exhausted Full Brother share');

    // 2) Husband (1/2) + 1 Full Sister (1/2) = 1 -> Consanguine Brother exhausted (0/1)
    const consExhausted = app.calculateFaraid(baseState({
      spouse: 'husband',
      sisters: 1,
      consanguineBrothers: 1
    }));
    const cbro = byKey(consExhausted.rows, 'consanguineBrothers');
    assert.ok(cbro, 'Consanguine Brother must remain visible when exhausted');
    assert.strictEqual(cbro.isExhausted, true);
    assert.strictEqual(cbro.isBlocked, false);
    assertFrac(cbro.shareFrac, 0, 1);

    // 3) Awl (13/12): Husband (1/4) + 2 Daughters (2/3) + Mother (1/6) + Full Brother -> Full Brother exhausted (0/1)
    const awlExhausted = app.calculateFaraid(baseState({
      spouse: 'husband',
      daughters: 2,
      mother: true,
      brothers: 1
    }));
    const bro2 = byKey(awlExhausted.rows, 'brothers');
    assert.ok(bro2, 'Full Brother must remain visible when Awl leaves zero residue');
    assert.strictEqual(bro2.isExhausted, true);
    assertFrac(bro2.shareFrac, 0, 1);
  });

  it('computes Al-Minbariyyah Awl (24 -> 27) with exact fractions and per-daughter shares', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ spouse: 'wife', father: true, mother: true, daughters: 2 }));
    assert.strictEqual(calc.adjustmentType, 'awl');
    assert.strictEqual(calc.aslBase, 24);
    assert.strictEqual(calc.finalBase, 27);
    assertFrac(byKey(calc.rows, 'spouse').shareFrac, 1, 9, 'Wife 3/27 = 1/9');
    assertFrac(byKey(calc.rows, 'father').shareFrac, 4, 27, 'Father 4/27');
    assertFrac(byKey(calc.rows, 'mother').shareFrac, 4, 27, 'Mother 4/27');
    assertFrac(byKey(calc.rows, 'daughters').shareFrac, 16, 27, '2 Daughters 16/27');
    assertFrac(byKey(calc.rows, 'daughters').perPersonFrac, 8, 27, 'Each Daughter 8/27');
  });

  it('computes Radd with spouse accurately: Wife 1/8 + Mother 1/6 + 1 Daughter 1/2 -> 4/32, 7/32, 21/32', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ spouse: 'wife', mother: true, daughters: 1 }));
    assert.strictEqual(calc.adjustmentType, 'radd');
    assertFrac(byKey(calc.rows, 'spouse').shareFrac, 1, 8, 'Wife fixed 1/8');
    assertFrac(byKey(calc.rows, 'mother').shareFrac, 7, 32, 'Mother after Radd');
    assertFrac(byKey(calc.rows, 'daughters').shareFrac, 21, 32, 'Daughter after Radd');
  });

  it('computes Umariyatayn with Father, but NOT with Paternal Grandfather (Hanafi rule)', () => {
    const app = loadAppFromHtml(html);
    const withFather = app.calculateFaraid(baseState({ spouse: 'wife', mother: true, father: true }));
    assert.strictEqual(withFather.isUmariyatayn, true);
    assertFrac(byKey(withFather.rows, 'spouse').shareFrac, 1, 4);
    assertFrac(byKey(withFather.rows, 'mother').shareFrac, 1, 4);
    assertFrac(byKey(withFather.rows, 'father').shareFrac, 1, 2);

    const withGrandfather = app.calculateFaraid(baseState({ spouse: 'wife', mother: true, grandfather: true }));
    assert.strictEqual(withGrandfather.isUmariyatayn, false);
    assertFrac(byKey(withGrandfather.rows, 'spouse').shareFrac, 1, 4);
    assertFrac(byKey(withGrandfather.rows, 'mother').shareFrac, 1, 3, 'Mother gets 1/3 of full estate with Grandfather');
    assertFrac(byKey(withGrandfather.rows, 'grandfather').shareFrac, 5, 12, 'Grandfather gets residue 5/12');
  });

  it('computes Sons + Daughters 2:1 Asaba with exact per-person fractions', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid(baseState({ mother: true, sons: 2, daughters: 1 }));
    assertFrac(byKey(calc.rows, 'mother').shareFrac, 1, 6);
    assertFrac(byKey(calc.rows, 'sons').shareFrac, 2, 3, '2 Sons get 4/5 of 5/6 = 2/3');
    assertFrac(byKey(calc.rows, 'sons').perPersonFrac, 1, 3, 'Each Son gets 1/3');
    assertFrac(byKey(calc.rows, 'daughters').shareFrac, 1, 6, '1 Daughter gets 1/5 of 5/6 = 1/6');
  });
});

describe('Extended Heirs — Grandparents, Grandchildren, and Half-Siblings (Hanafi Sirajiyyah)', () => {
  it('Grandmothers: Father blocks Paternal Grandmother but Maternal Grandmother still takes 1/6; both share 1/6 equally when parents absent', () => {
    const app = loadAppFromHtml(html);
    const withFather = app.calculateFaraid(baseState({
      father: true,
      maternalGrandmother: true,
      paternalGrandmother: true,
      sons: 1
    }));
    assertFrac(byKey(withFather.rows, 'maternalGrandmother').shareFrac, 1, 6);
    assert.strictEqual(byKey(withFather.rows, 'paternalGrandmother').isBlocked, true);

    const bothEligible = app.calculateFaraid(baseState({
      maternalGrandmother: true,
      paternalGrandmother: true,
      sons: 1
    }));
    assertFrac(byKey(bothEligible.rows, 'maternalGrandmother').shareFrac, 1, 12);
    assertFrac(byKey(bothEligible.rows, 'paternalGrandmother').shareFrac, 1, 12);
  });

  it('Grandchildren: 1 Daughter (1/2) + Son\'s Daughter -> Son\'s Daughter gets 1/6 Takmilah; 2 Daughters block Son\'s Daughter unless Son\'s Son rescues her', () => {
    const app = loadAppFromHtml(html);
    const takmilah = app.calculateFaraid(baseState({ father: true, daughters: 1, granddaughters: 2 }));
    assertFrac(byKey(takmilah.rows, 'daughters').shareFrac, 1, 2);
    assertFrac(byKey(takmilah.rows, 'granddaughters').shareFrac, 1, 6);
    assertFrac(byKey(takmilah.rows, 'granddaughters').perPersonFrac, 1, 12);
    assertFrac(byKey(takmilah.rows, 'father').shareFrac, 1, 3, 'Father 1/6 fixed + 1/6 residue');

    const blockedByTwo = app.calculateFaraid(baseState({ father: true, daughters: 2, granddaughters: 1 }));
    assert.strictEqual(byKey(blockedByTwo.rows, 'granddaughters').isBlocked, true);

    const mubarakRescue = app.calculateFaraid(baseState({ daughters: 2, grandsons: 1, granddaughters: 1 }));
    assertFrac(byKey(mubarakRescue.rows, 'daughters').shareFrac, 2, 3);
    assertFrac(byKey(mubarakRescue.rows, 'grandsons').shareFrac, 2, 9);
    assertFrac(byKey(mubarakRescue.rows, 'granddaughters').shareFrac, 1, 9);
  });

  it('Uterine Siblings (Quran 4:12): 1 gets 1/6, 2+ share 1/3 equally, blocked by female descendant or Grandfather', () => {
    const app = loadAppFromHtml(html);
    const twoUterine = app.calculateFaraid(baseState({ mother: true, uterineSiblings: 2, brothers: 1 }));
    // Mother gets 1/6 (since totalSiblings = 3 >= 2), 2 Uterine get 1/3 (1/6 each), Full Brother gets residue 1/2
    assertFrac(byKey(twoUterine.rows, 'mother').shareFrac, 1, 6);
    assertFrac(byKey(twoUterine.rows, 'uterineSiblings').shareFrac, 1, 3);
    assertFrac(byKey(twoUterine.rows, 'uterineSiblings').perPersonFrac, 1, 6);
    assertFrac(byKey(twoUterine.rows, 'brothers').shareFrac, 1, 2);

    const blockedByDaughter = app.calculateFaraid(baseState({ daughters: 1, uterineSiblings: 2 }));
    assert.strictEqual(byKey(blockedByDaughter.rows, 'uterineSiblings').isBlocked, true);
  });

  it('Consanguine Siblings: 1 Full Sister (1/2) + Consanguine Sister -> 1/6 Takmilah; Full Sister as Asaba ma\'al-Ghayr blocks Consanguine Brother', () => {
    const app = loadAppFromHtml(html);
    const takmilah = app.calculateFaraid(baseState({ spouse: 'husband', sisters: 1, consanguineSisters: 1 }));
    // Husband 1/2 + Full Sister 1/2 + Consanguine Sister 1/6 = 7/6 -> Awl 6 -> 7!
    assert.strictEqual(takmilah.aslBase, 6);
    assert.strictEqual(takmilah.finalBase, 7);
    assertFrac(byKey(takmilah.rows, 'spouse').shareFrac, 3, 7);
    assertFrac(byKey(takmilah.rows, 'sisters').shareFrac, 3, 7);
    assertFrac(byKey(takmilah.rows, 'consanguineSisters').shareFrac, 1, 7);

    const blockedByMaalGhayr = app.calculateFaraid(baseState({
      daughters: 1,
      sisters: 1,
      consanguineBrothers: 1
    }));
    assertFrac(byKey(blockedByMaalGhayr.rows, 'daughters').shareFrac, 1, 2);
    assertFrac(byKey(blockedByMaalGhayr.rows, 'sisters').shareFrac, 1, 2);
    assert.strictEqual(byKey(blockedByMaalGhayr.rows, 'consanguineBrothers').isBlocked, true);
  });
});

describe('Pre-Distribution Estate Deductions & Localized Digit Parsing', () => {
  it('deducts funeral, debt, and caps Wasiyyah at 1/3 of post-debt estate', () => {
    const app = loadAppFromHtml(html);
    const ded = app.calculateDeductions({
      grossEstate: 1500000,
      funeralCost: 50000,
      debtAmount: 250000,
      wasiyyahAmount: 500000,
      capWasiyyah: true
    });
    assert.strictEqual(ded.afterDebt, 1200000);
    assert.strictEqual(ded.maxWasiyyah, 400000);
    assert.strictEqual(ded.effectiveWasiyyah, 400000);
    assert.strictEqual(ded.wasiyyahCapped, true);
    assert.strictEqual(ded.netEstate, 800000);
    assert.strictEqual(ded.insolvent, false);
  });

  it('handles insolvent estate when funeral + debt >= gross estate', () => {
    const app = loadAppFromHtml(html);
    const ded = app.calculateDeductions({
      grossEstate: 500000,
      funeralCost: 50000,
      debtAmount: 600000,
      wasiyyahAmount: 100000,
      capWasiyyah: true
    });
    assert.strictEqual(ded.netEstate, 0);
    assert.strictEqual(ded.effectiveWasiyyah, 0);
    assert.strictEqual(ded.insolvent, true);
  });

  it('parses Bengali, Arabic-Indic, and formatted ASCII numerals with NFC normalization', () => {
    const app = loadAppFromHtml(html);
    assert.strictEqual(app.parseLocalizedNumber('১২,০০,০০০'), 1200000);
    assert.strictEqual(app.parseLocalizedNumber('١٬٢٠٠٬٠٠٠'), 1200000);
    assert.strictEqual(app.parseLocalizedNumber('1,250,500.5'), 1250500.5);
    assert.strictEqual(app.parseLocalizedNumber(''), 0);
  });
});

describe('Semantic Perceptual Color Tokens — WCAG 2.x & APCA Contrast Contract', () => {
  it('enforces OKLCH softened extremes and WCAG + APCA contrast across light and dark themes', () => {
    const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/i);
    assert.ok(styleMatch, 'Expected <style> block');
    const css = styleMatch[1];

    const lightVars = extractThemeVars(css, /:root\s*\{([\s\S]*?)\}/);
    const darkVars = extractThemeVars(css, /\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);

    for (const [themeName, vars] of [['light', lightVars], ['dark', darkVars]]) {
      const resolve = (name) => parseOklch(vars[name]);

      const canvas = resolve('--bg-canvas');
      const surface = resolve('--bg-surface');
      const elevated = resolve('--bg-elevated');
      const textPri = resolve('--text-primary');
      const textSec = resolve('--text-secondary');
      const borderSubtle = resolve('--border-subtle');
      const accent = resolve('--bg-accent');
      const onAccent = resolve('--text-on-accent');
      const accentSoft = resolve('--bg-accent-soft');
      const onAccentSoft = resolve('--text-on-accent-soft');

      // Softened extremes: no pure black (0) or pure white (1)
      for (const [tokName, tok] of [['--bg-canvas', canvas], ['--bg-surface', surface], ['--text-primary', textPri]]) {
        assert.ok(tok.L > 0.05 && tok.L < 0.996, `${themeName} ${tokName} L=${tok.L} must avoid pure 0/1 extremes`);
      }

      // Dark mode tonal surface elevation: canvas < surface < elevated
      if (themeName === 'dark') {
        assert.ok(canvas.L < surface.L && surface.L < elevated.L, 'Dark mode must step surfaces lighter for elevation');
      }

      // Body text pairs: WCAG >= 4.5 and |APCA Lc| >= 60
      for (const [bgName, bg] of [['canvas', canvas], ['surface', surface], ['elevated', elevated]]) {
        for (const [fgName, fg] of [['text-primary', textPri], ['text-secondary', textSec]]) {
          const wcag = wcagContrast(fg.srgb, bg.srgb);
          const lc = Math.abs(apcaContrast(fg.srgb, bg.srgb));
          assert.ok(wcag >= 4.5, `${themeName} ${fgName} on ${bgName}: WCAG ${wcag.toFixed(2)} < 4.5`);
          assert.ok(lc >= 60, `${themeName} ${fgName} on ${bgName}: |APCA Lc| ${lc.toFixed(1)} < 60`);
        }
        // UI border >= 3.0 WCAG & |Lc| >= 30
        const borderWcag = wcagContrast(borderSubtle.srgb, bg.srgb);
        const borderLc = Math.abs(apcaContrast(borderSubtle.srgb, bg.srgb));
        assert.ok(borderWcag >= 3.0, `${themeName} border-subtle on ${bgName}: WCAG ${borderWcag.toFixed(2)} < 3.0`);
        assert.ok(borderLc >= 30, `${themeName} border-subtle on ${bgName}: |APCA Lc| ${borderLc.toFixed(1)} < 30`);
      }

      // Accent & soft-accent explicit pairing contracts
      assert.ok(wcagContrast(onAccent.srgb, accent.srgb) >= 4.5, `${themeName} --text-on-accent on --bg-accent WCAG < 4.5`);
      assert.ok(Math.abs(apcaContrast(onAccent.srgb, accent.srgb)) >= 60, `${themeName} --text-on-accent on --bg-accent |Lc| < 60`);
      assert.ok(wcagContrast(onAccentSoft.srgb, accentSoft.srgb) >= 4.5, `${themeName} --text-on-accent-soft on --bg-accent-soft WCAG < 4.5`);
      assert.ok(Math.abs(apcaContrast(onAccentSoft.srgb, accentSoft.srgb)) >= 60, `${themeName} --text-on-accent-soft on --bg-accent-soft |Lc| < 60`);

      // Chart palette explicit pairing contracts (--c1..--c8 with --on-c1..--on-c8)
      // AND WCAG 1.4.11 non-text graphical contrast (>= 3.0:1) against surface & subtle track
      const subtle = resolve('--bg-subtle');
      for (let i = 1; i <= 8; i++) {
        const cBg = resolve(`--c${i}`);
        const cFg = resolve(`--on-c${i}`);
        const cWcag = wcagContrast(cFg.srgb, cBg.srgb);
        const cLc = Math.abs(apcaContrast(cFg.srgb, cBg.srgb));
        assert.ok(cWcag >= 4.5, `${themeName} --on-c${i} on --c${i}: WCAG ${cWcag.toFixed(2)} < 4.5`);
        assert.ok(cLc >= 55, `${themeName} --on-c${i} on --c${i}: |Lc| ${cLc.toFixed(1)} < 55`);

        const nonTextSurface = wcagContrast(cBg.srgb, surface.srgb);
        const nonTextSubtle = wcagContrast(cBg.srgb, subtle.srgb);
        assert.ok(nonTextSurface >= 3.0, `${themeName} --c${i} on --bg-surface non-text WCAG ${nonTextSurface.toFixed(2)} < 3.0`);
        assert.ok(nonTextSubtle >= 3.0, `${themeName} --c${i} on --bg-subtle non-text WCAG ${nonTextSubtle.toFixed(2)} < 3.0`);
      }

      // Dark mode border ΔT >= 40 above elevated surface
      if (themeName === 'dark') {
        const deltaT = Math.round((borderSubtle.L - elevated.L) * 100);
        assert.ok(deltaT >= 40, `dark --border-subtle ΔT (${deltaT}) above --bg-elevated must be >= 40`);
      }
    }

    // Ensure @media (prefers-color-scheme: dark) :root[data-theme="auto"] matches [data-theme="dark"]
    const autoDarkVars = extractThemeVars(css, /:root\[data-theme="auto"\]\s*\{([\s\S]*?)\}/);
    assert.deepStrictEqual(autoDarkVars, darkVars, ':root[data-theme="auto"] dark tokens must match [data-theme="dark"]');
  });
});

describe('Security, Non-Finite Guards, A11y & Bengali Review Regressions', () => {
  it('guards against Infinity / NaN inputs in calculateFaraid, calculateDeductions, and frac without hanging', () => {
    const app = loadAppFromHtml(html);
    const calc = app.calculateFaraid({
      lang: 'constructor',
      sons: Infinity,
      brothers: NaN,
      sisters: -5,
      mother: true
    });
    // Mother alone (since sons=0, brothers=0, sisters=0 after sanitization) -> Radd 1/1
    assertFrac(byKey(calc.rows, 'mother').shareFrac, 1, 1);

    const ded = app.calculateDeductions({
      grossEstate: Infinity,
      funeralCost: NaN,
      debtAmount: -100,
      wasiyyahAmount: Infinity
    });
    assert.strictEqual(ded.netEstate, 0);
    assert.strictEqual(Number.isNaN(ded.totalDeductions), false);
  });

  it('rejects prototype-chain URL hashes (#l=constructor&c=toString&e=Infinity&so=1.7) and syncs slider', () => {
    const { app, elements, sandbox } = loadAppFromHtml(html, {
      withContext: true,
      hash: '#l=constructor&c=toString&e=2500000&so=2.9&wv=3.5&sp=wife'
    });
    assert.ok(app);
    assert.strictEqual(sandbox.document.documentElement.lang, 'bn', 'Invalid lang must fall back to bn');
    assert.strictEqual(elements.get('in-estate').value, '25', 'Estate slider must sync to 25 Lakh on hash load');
    assert.strictEqual(elements.get('val-sons').textContent, '২', 'Fractional son count in hash must truncate to integer');
    assert.strictEqual(elements.get('val-wives').textContent, '৩', 'Fractional wife count in hash must truncate to integer');
  });

  it('strips ZWSP before NFC, rejects negative numbers, and parses Bengali/English unit words in parseLocalizedNumber', () => {
    const app = loadAppFromHtml(html);
    assert.strictEqual(app.parseLocalizedNumber('-5000'), 0);
    assert.strictEqual(app.parseLocalizedNumber('-৫০০০'), 0);
    assert.strictEqual(app.parseLocalizedNumber('১০ লক্ষ'), 1000000);
    assert.strictEqual(app.parseLocalizedNumber('১২.৫ লক্ষ'), 1250000);
    assert.strictEqual(app.parseLocalizedNumber('১ কোটি'), 10000000);
    assert.strictEqual(app.parseLocalizedNumber('50k'), 50000);
    // Decomposed ko ("ক\u09C7\u200B\u09BE") with ZWSP between combining marks must normalize to NFC "কো"
    assert.strictEqual(app.normalizeText('ক\u09C7\u200B\u09BE'), 'কো');
  });

  it('provides clean currency quick-amount presets (no garbled "৫ ১০ হাজার"), skip-link, role="alert", and aria-live status', () => {
    const app = loadAppFromHtml(html);
    for (const code of ['BDT', 'INR', 'USD', 'SAR', 'GBP', 'EUR']) {
      const presets = app.CURRENCIES[code].presets;
      assert.ok(Array.isArray(presets) && presets.length === 5, `${code} must define 5 explicit quick-amount presets`);
      for (const p of presets) {
        assert.ok(!/হাজার.*হাজার|\d+\s+10k/.test(`${p.bn} ${p.en}`), `Garbled preset label in ${code}: ${JSON.stringify(p)}`);
      }
    }
    assert.ok(html.includes('id="sr-status"') && html.includes('aria-live="polite"'), 'Must include polite live-region announcer');
    assert.ok(/id="deduction-alert"[^>]*role="alert"/.test(html), 'Deduction alert must have role="alert"');
    assert.ok(html.includes('class="skip-link"'), 'Must include keyboard skip-to-main-content link');
    assert.ok(!/role="tablist"[^>]*style="display:\s*contents/.test(html), 'tablist must not use display: contents');
  });
});

describe('Property-Based Invariants & Trilingual I18N / NFC Integrity', () => {
  it('guarantees exact 1/1 total distribution and exact per-person * count = group share across 1,500 combinations', () => {
    const app = loadAppFromHtml(html);
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];

    for (let i = 0; i < 1500; i++) {
      const st = baseState({
        lang: pick(['bn', 'en', 'ar']),
        spouse: pick(['none', 'husband', 'wife']),
        wives: pick([1, 2, 3, 4]),
        spouseRadd: rand() < 0.3,
        father: rand() < 0.35,
        mother: rand() < 0.45,
        grandfather: rand() < 0.3,
        maternalGrandmother: rand() < 0.3,
        paternalGrandmother: rand() < 0.3,
        sons: pick([0, 0, 1, 2, 5]),
        daughters: pick([0, 0, 1, 2, 4]),
        grandsons: pick([0, 0, 1, 2]),
        granddaughters: pick([0, 0, 1, 2, 3]),
        brothers: pick([0, 0, 1, 2, 3]),
        sisters: pick([0, 0, 1, 2, 3]),
        consanguineBrothers: pick([0, 0, 1, 2]),
        consanguineSisters: pick([0, 0, 1, 2]),
        uterineSiblings: pick([0, 0, 1, 2, 3])
      });

      const calc = app.calculateFaraid(st);
      const anySelected = st.spouse !== 'none' || st.father || st.mother
        || st.grandfather || st.maternalGrandmother || st.paternalGrandmother
        || st.sons > 0 || st.daughters > 0 || st.grandsons > 0 || st.granddaughters > 0
        || st.brothers > 0 || st.sisters > 0
        || st.consanguineBrothers > 0 || st.consanguineSisters > 0 || st.uterineSiblings > 0;

      if (!anySelected) {
        assert.strictEqual(calc.rows.length, 0);
        assertFrac(calc.distributedSum, 0, 1);
      } else {
        assertFrac(calc.distributedSum, 1, 1, `Scenario #${i}: ${JSON.stringify(st)}`);
        for (const r of calc.rows) {
          assert.ok(r.ruleLabel && !r.ruleLabel.includes('undefined'), `Row ${r.key} has invalid ruleLabel: ${r.ruleLabel}`);
          if (!r.isBlocked && !r.isExhausted) {
            assert.ok(r.shareFrac.n > 0, `Active row ${r.key} should have positive share`);
            // perPersonFrac * count === shareFrac
            const prodN = r.perPersonFrac.n * r.count;
            const prodD = r.perPersonFrac.d;
            const reduced = app.frac(prodN, prodD);
            assertFrac(reduced, r.shareFrac.n, r.shareFrac.d, `Row ${r.key} perPerson * count`);
          }
        }
      }
    }
  });

  it('maintains 100% key parity across bn/en/ar and NFC Unicode normalization for all Bengali strings', () => {
    const app = loadAppFromHtml(html);
    const bnKeys = Object.keys(app.I18N.bn).sort();
    const enKeys = Object.keys(app.I18N.en).sort();
    const arKeys = Object.keys(app.I18N.ar).sort();
    assert.deepStrictEqual(enKeys, bnKeys, 'en I18N keys must match bn keys');
    assert.deepStrictEqual(arKeys, bnKeys, 'ar I18N keys must match bn keys');

    for (const [k, v] of Object.entries(app.I18N.bn)) {
      assert.strictEqual(v, v.normalize('NFC'), `I18N.bn.${k} must be NFC-normalized`);
    }
    for (const item of app.QURAN_REFS) {
      assert.strictEqual(item.ref.bn, item.ref.bn.normalize('NFC'));
      assert.strictEqual(item.tr.bn, item.tr.bn.normalize('NFC'));
      assert.strictEqual(item.math.bn, item.math.bn.normalize('NFC'));
    }
  });
});
