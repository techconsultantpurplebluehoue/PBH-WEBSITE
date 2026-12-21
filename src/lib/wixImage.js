// Pictures hosted on Wix (static.wixstatic.com/media/<file>) are full-size
// originals, often several megabytes. Wix resizes on the fly when the link asks
// for a size, and serves AVIF/WebP to browsers that accept them.
// Any other link is returned unchanged.
const WIX_MEDIA = /^https?:\/\/static\.wixstatic\.com\/media\/([^/?#]+)(?:[?#].*)?$/i;

export const isWixImage = (url) => typeof url === 'string' && WIX_MEDIA.test(url);

export const wixImageUrl = (url, width = 1600, quality = 85) => {
  if (typeof url !== 'string') return url;
  // Pictures uploaded in Sanity: ask its image CDN for the right size and a modern format.
  if (/^https:\/\/cdn\.sanity\.io\/images\//i.test(url) && !url.includes('?') && !/\.(svg|gif)$/i.test(url)) {
    return `${url}?w=${Math.max(1, Math.round(width))}&q=${quality}&auto=format&fit=max`;
  }
  const match = url.match(WIX_MEDIA);
  if (!match) return url;
  const file = match[1];
  if (/\.(svg|gif)$/i.test(file)) return url;
  const w = Math.max(1, Math.round(width));
  // "fit" keeps the whole picture and its shape; the tall height limit means only
  // the width decides the size.
  return `https://static.wixstatic.com/media/${file}/v1/fit/w_${w},h_${w * 3},q_${quality},enc_auto/${file}`;
};
