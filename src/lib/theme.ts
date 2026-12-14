/**
 * Theme presets + CSS generator. Pure (no server/client APIs) so the admin
 * page can use it for live preview and the root layout for SSR.
 * All presets are dark: the app's text colours assume a dark canvas.
 */

export interface ThemePreset {
  id: string;
  name: string;
  /** page background, deepest surface, card surface, raised surface, hard edge */
  bg: string;
  surface2: string;
  surface: string;
  raised: string;
  edge: string;
  /** neutral steps used by the slate/gray utility remap */
  g50: string;
  g200: string;
  g300: string;
  accent: string;
  gold: string;
}

export const THEMES: ThemePreset[] = [
  { id: 'teal', name: 'Teal & Mint', bg: '#092228', surface2: '#0d2c33', surface: '#153a41', raised: '#1d4a52', edge: '#04141a', g50: '#0f333a', g200: '#21505a', g300: '#33666f', accent: '#86e0bc', gold: '#e8b052' },
  { id: 'midnight', name: 'Midnight Blue', bg: '#0b1020', surface2: '#10172b', surface: '#182140', raised: '#222d54', edge: '#050813', g50: '#131b34', g200: '#2a3562', g300: '#3d4a80', accent: '#7aa2ff', gold: '#ffc857' },
  { id: 'graphite', name: 'Graphite & Amber', bg: '#111214', surface2: '#17181b', surface: '#202226', raised: '#2b2e33', edge: '#08090a', g50: '#1a1c1f', g200: '#34373d', g300: '#4a4e56', accent: '#f5b942', gold: '#7ed6c1' },
  { id: 'wine', name: 'Wine & Rose', bg: '#1a0d12', surface2: '#22111a', surface: '#321a27', raised: '#43243a', edge: '#0d0508', g50: '#2a1520', g200: '#4a2a3b', g300: '#633b50', accent: '#ff7a90', gold: '#f3c677' },
  { id: 'forest', name: 'Forest & Lime', bg: '#0a1a10', surface2: '#0f2417', surface: '#163322', raised: '#1f4630', edge: '#040d07', g50: '#112b1c', g200: '#2a5a3e', g300: '#3d7554', accent: '#9be564', gold: '#f0c75e' },
];

export const DEFAULT_THEME_ID = 'teal';
export const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function getTheme(id: string | null | undefined): ThemePreset {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function toHex([r, g, b]: number[]) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
/** t = 0 → a, t = 1 → b */
function mix(a: string, b: string, t: number) {
  const x = rgb(a), y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function accentOf(themeId: string | null | undefined, custom?: string | null) {
  return custom && HEX_RE.test(custom) ? custom.toLowerCase() : getTheme(themeId).accent;
}

/** `html:root{...}` overrides. Specificity beats the stylesheet's :root regardless of order. */
export function buildThemeCss(themeId: string | null | undefined, customAccent?: string | null): string {
  const t = getTheme(themeId);
  const a = accentOf(themeId, customAccent);
  const dark = mix(a, '#000000', 0.14);
  const light = mix(a, '#ffffff', 0.3);
  const onAccent = luminance(a) > 0.35 ? '#06231c' : '#ffffff';
  const [r, g, b] = rgb(a);

  const vars: Record<string, string> = {
    '--canvas': t.bg, '--bg': t.bg,
    '--surface': t.surface, '--surface-2': t.surface2, '--surface-muted': t.surface2, '--surface-raised': t.raised,
    '--navy': t.raised, '--edge-navy': t.edge, '--edge-white': t.edge,
    '--gray-50': t.g50, '--gray-100': t.surface, '--gray-200': t.g200, '--gray-300': t.g300,
    '--gold': t.gold, '--amber': t.gold,
    '--mint': a, '--orange': a, '--mint-dark': dark, '--orange-dark': dark, '--orange-light': light,
    '--edge-orange': mix(a, '#000000', 0.45), '--on-mint': onAccent,
    '--accent-rgb': `${r} ${g} ${b}`,
    '--surface-2-rgb': rgb(t.surface2).join(' '),
    '--color-orange-50': mix(a, t.bg, 0.85), '--color-orange-100': mix(a, t.bg, 0.78),
    '--color-orange-200': mix(a, t.bg, 0.62), '--color-orange-300': mix(a, t.bg, 0.25),
    '--color-orange-400': a, '--color-orange-500': a, '--color-orange-600': dark,
    '--color-orange-700': light, '--color-orange-800': mix(a, '#ffffff', 0.5),
    '--color-orange-900': mix(a, '#ffffff', 0.7), '--color-orange-950': mix(a, '#ffffff', 0.85),
  };
  for (const scale of ['slate', 'gray', 'zinc', 'neutral', 'stone']) {
    vars[`--color-${scale}-50`] = t.g50;
    vars[`--color-${scale}-100`] = t.surface;
    vars[`--color-${scale}-200`] = t.g200;
    vars[`--color-${scale}-300`] = t.g300;
  }
  return `html:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`;
}
