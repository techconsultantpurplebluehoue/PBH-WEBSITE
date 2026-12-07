// Turns the editor-built "Page sections" list from Sanity into the same row
// shapes the case study layout already knows how to draw, so a hand-built page
// looks like every other case study.
//
// Each media item must already carry `aspect` (width / height).

const TARGET_ASPECT_SUM = 2.2;
const MAX_PER_ROW = 3;

/** Packs one section's media into rows, keeping the editor's order. */
export const packMediaRows = (media = []) => {
  const rows = [];
  let row = [];
  let rowAspect = 0;

  const flush = () => {
    if (row.length === 0) return;
    if (row.length === 1 && row[0].aspect < 1.2) {
      rows.push({ type: 'single-padded', images: row });
    } else {
      rows.push({ type: 'justified-row', images: row, aspectSum: rowAspect });
    }
    row = [];
    rowAspect = 0;
  };

  media.forEach((item) => {
    // A paragraph placed between images by the editor.
    if (item.textBlock) {
      flush();
      rows.push({ type: 'text', block: item.textBlock, manual: true });
      return;
    }
    // A row of video links (Instagram, YouTube, Vimeo) is its own row.
    if (item.embedLinks?.length) {
      flush();
      rows.push({ type: 'embed-row', links: item.embedLinks });
      return;
    }
    // A very wide item gets the full width to itself.
    if (item.aspect >= 2.0) {
      flush();
      rows.push({ type: 'full-bleed-landscape', images: [item] });
      return;
    }
    row.push(item);
    rowAspect += item.aspect;
    if (rowAspect >= TARGET_ASPECT_SUM || row.length >= MAX_PER_ROW) flush();
  });
  flush();

  return rows;
};

/**
 * @param sections   [{ kind: 'paragraph', heading, text } | { kind: 'media', media: [...] }]
 * @param enhance    adds `aspect`, `isPortrait` etc. to a list of media items
 * @returns          layout slots, or [] when there is nothing to show
 */
export const buildSectionSlots = (sections, enhance = (list) => list) => {
  if (!Array.isArray(sections)) return [];
  const slots = [];

  sections.forEach((section) => {
    if (!section) return;

    if (section.kind === 'paragraph') {
      const text = typeof section.text === 'string' ? section.text.trim() : '';
      if (!text) return;
      const heading = typeof section.heading === 'string' ? section.heading.trim() : '';
      slots.push({ type: 'text', block: { label: heading, text } });
      return;
    }

    const media = enhance(Array.isArray(section.media) ? section.media.filter(Boolean) : []);
    const plain = media.filter((item) => !item.embedLinks?.length && !item.textBlock);

    // An explicit layout chosen in Sanity; otherwise the rows are packed automatically.
    if (section.layout === 'row' && plain.length > 0 && plain.length === media.length) {
      slots.push({ type: 'justified-row', images: plain, aspectSum: plain.reduce((sum, item) => sum + item.aspect, 0) });
      return;
    }
    if (section.layout === 'tall' && media.length === 1 && plain.length === 1) {
      slots.push({ type: 'single-padded', images: plain });
      return;
    }
    if (section.layout === 'wide' && media.length === 1 && plain.length === 1) {
      slots.push({ type: 'full-bleed-landscape', images: plain });
      return;
    }
    packMediaRows(media).forEach((row) => slots.push(row));
  });

  return slots;
};
