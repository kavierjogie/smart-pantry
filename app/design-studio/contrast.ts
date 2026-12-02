// WCAG 2.2 relative-luminance contrast ratio.
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
    .map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
    .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
}

export function ratio(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

import type { Palette } from './concepts'

// [label, fg key, bg key, minimum]
export const PAIRS: [string, keyof Palette, keyof Palette, number][] = [
  ['Body text on page', 'text', 'bg', 4.5],
  ['Body text on card', 'text', 'surface', 4.5],
  ['Muted text on card', 'muted', 'surface', 4.5],
  ['Muted text on page', 'muted', 'bg', 4.5],
  ['Muted text on tinted card', 'muted', 'surfaceAlt', 4.5],
  ['Button label on primary', 'onPrimary', 'primary', 4.5],
  ['Primary as link on card', 'primary', 'surface', 4.5],
  ['Success text on card', 'ok', 'surface', 4.5],
  ['Warning text on card', 'warn', 'surface', 4.5],
  ['Danger text on card', 'danger', 'surface', 4.5],
  ['Input border on card (non-text)', 'strongBorder', 'surface', 3],
  ['Focus ring on page (non-text)', 'focus', 'bg', 3],
]
