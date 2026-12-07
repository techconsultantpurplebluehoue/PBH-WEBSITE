// Builds a page background and an accent colour from a banner image's own
// colours (Sanity stores a palette for every image), so a case study without a
// hand-picked theme still gets colours that match its banner and stay readable.

const toRgb = (hex) => {
  if (typeof hex !== 'string') return null;
  let c = hex.trim().replace('#', '');
  if (c.length === 3) c = c.split('').map((ch) => ch + ch).join('');
  if (!/^[0-9a-f]{6}$/i.test(c)) return null;
  return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
};

const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const luminance = (hex) => {
  const rgb = toRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const mix = (hex, target, amount) => {
  const from = toRgb(hex);
  const to = toRgb(target);
  return toHex(from.map((v, i) => v + (to[i] - v) * amount));
};

const MAX_BG_LUMINANCE = 0.05; // dark enough for white body text
const MIN_ACCENT_CONTRAST = 4.5;

/**
 * @param palette { darkVibrant, darkMuted, dominant, vibrant, lightVibrant, lightMuted } hex strings
 * @returns { bg, btn } or null when the image has no usable palette
 */
export const themeFromBannerPalette = (palette) => {
  if (!palette) return null;
  const base = [palette.darkVibrant, palette.darkMuted, palette.dominant, palette.vibrant].find((c) => toRgb(c));
  if (!base) return null;

  let bg = base;
  for (let i = 0; i < 20 && luminance(bg) > MAX_BG_LUMINANCE; i++) bg = mix(bg, '#000000', 0.12);

  let btn = [palette.lightVibrant, palette.lightMuted, palette.vibrant].find((c) => toRgb(c)) || '#d4cefc';
  for (let i = 0; i < 20 && contrast(btn, bg) < MIN_ACCENT_CONTRAST; i++) btn = mix(btn, '#ffffff', 0.15);

  return { bg, btn };
};
