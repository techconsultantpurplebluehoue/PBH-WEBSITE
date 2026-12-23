import { defineField, defineArrayMember } from 'sanity'

const altAndCaption = [
  defineField({ name: 'alt', title: 'Alt text (describes the picture)', type: 'string' }),
  defineField({ name: 'caption', title: 'Caption', type: 'string' }),
]

const layoutField = defineField({
  name: 'layout',
  title: 'Layout',
  type: 'string',
  description: 'How this block sits on the page. Automatic suits most cases.',
  options: {
    list: [
      { title: 'Automatic', value: 'auto' },
      { title: 'Side by side, full width', value: 'row' },
      { title: 'One tall image, centred', value: 'tall' },
      { title: 'One image, edge to edge', value: 'wide' },
    ],
  },
})

const imageMember = defineArrayMember({
  type: 'image',
  title: 'Image or GIF',
  options: { hotspot: true },
  fields: altAndCaption,
})

const videoMember = defineArrayMember({
  type: 'file',
  name: 'videoFile',
  title: 'Video',
  options: { accept: 'video/*' },
  fields: altAndCaption,
})

/**
 * "Page sections" — the editor builds the case study page block by block, in any
 * order. On the website these replace the automatic paragraphs + gallery layout.
 */
export const pageSectionsField = defineField({
  name: 'pageSections',
  title: '5. Page content — in the same order as the website',
  type: 'array',
  description:
    'This list IS the middle of the page, top to bottom: each paragraph, image row and video row in the order visitors see it. Drag an item to move it. To add something in between, open the ⋮ menu on an item and choose "Add item before" or "Add item after", then pick Paragraph, Image, Images, Video, Videos, Video links or Mixed media. If this list is empty, the page is built from the older paragraph and image fields further down.',
  of: [
    defineArrayMember({
      type: 'object',
      name: 'paragraphBlock',
      title: 'Paragraph',
      fields: [
        defineField({ name: 'heading', title: 'Small heading (optional)', type: 'string', description: 'For example: Overview, The Challenge, Execution.' }),
        defineField({ name: 'text', title: 'Paragraph text', type: 'text', rows: 8, validation: (Rule) => Rule.required() }),
      ],
      preview: {
        select: { heading: 'heading', text: 'text' },
        prepare: ({ heading, text }) => ({ title: heading || 'Paragraph', subtitle: text }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'imageBlock',
      title: 'Image or GIF (one)',
      fields: [
        defineField({ name: 'image', title: 'Image or GIF', type: 'image', options: { hotspot: true }, fields: altAndCaption, validation: (Rule) => Rule.required() }),
        layoutField,
      ],
      preview: {
        select: { media: 'image', alt: 'image.alt' },
        prepare: ({ media, alt }) => ({ title: 'Image', subtitle: alt, media }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'imagesBlock',
      title: 'Images or GIFs (several, side by side)',
      fields: [
        defineField({ name: 'images', title: 'Images or GIFs', type: 'array', description: 'Up to 3 fit in one row. More than that wrap onto the next row.', of: [imageMember], options: { layout: 'grid' }, validation: (Rule) => Rule.min(1) }),
        layoutField,
      ],
      preview: {
        select: { media: 'images.0', images: 'images' },
        prepare: ({ media, images }) => ({ title: `Images (${Array.isArray(images) ? images.length : 0})`, media }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'videoBlock',
      title: 'Video (one)',
      fieldsets: [
        { name: 'desktop', title: '💻 DESKTOP & LAPTOP VERSION', description: 'Plays on laptops, desktops and tablets.', options: { collapsible: false } },
        { name: 'mobile', title: '📱 MOBILE VERSION (phones)', description: 'Plays on phones only, in the same place. Leave empty and phones play the desktop video.', options: { collapsible: false } },
      ],
      fields: [
        defineField({ name: 'file', fieldset: 'desktop', title: 'Desktop video', type: 'file', options: { accept: 'video/*' } }),
        defineField({ name: 'link', fieldset: 'desktop', title: 'Or a YouTube / Vimeo link (instead of uploading)', type: 'url', description: 'Used only when no desktop video is uploaded.' }),
        defineField({ name: 'mobileFile', fieldset: 'mobile', title: 'Mobile video (optional)', type: 'file', options: { accept: 'video/*' } }),
        defineField({ name: 'alt', title: 'What the video shows (optional)', type: 'string' }),
      ],
      preview: {
        select: { alt: 'alt', link: 'link', filename: 'file.asset.originalFilename', mobile: 'mobileFile.asset.originalFilename' },
        prepare: ({ alt, link, filename, mobile }) => ({ title: mobile ? 'Video · 💻 Desktop + 📱 Mobile' : 'Video', subtitle: alt || filename || link }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'videosBlock',
      title: 'Videos (several, side by side)',
      fields: [
        defineField({ name: 'videos', title: 'Videos', type: 'array', of: [videoMember], validation: (Rule) => Rule.min(1) }),
      ],
      preview: {
        select: { videos: 'videos' },
        prepare: ({ videos }) => ({ title: `Videos (${Array.isArray(videos) ? videos.length : 0})` }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'videoLinksBlock',
      title: 'Video links, side by side (Instagram, YouTube, Vimeo)',
      fields: [
        defineField({ name: 'links', title: 'Video links, left to right', type: 'array', description: 'Paste 1 to 6 links. They appear side by side in this order.', of: [{ type: 'url' }], validation: (Rule) => Rule.min(1).max(6) }),
      ],
      preview: {
        select: { links: 'links' },
        prepare: ({ links }) => ({ title: `Video links (${Array.isArray(links) ? links.length : 0})`, subtitle: Array.isArray(links) ? links.join('  ·  ') : '' }),
      },
    }),
    defineArrayMember({
      type: 'object',
      name: 'mixedMediaBlock',
      title: 'Mixed media (images, GIFs and videos together)',
      fields: [
        defineField({ name: 'items', title: 'Images, GIFs and videos', type: 'array', of: [imageMember, videoMember], validation: (Rule) => Rule.min(1) }),
        layoutField,
      ],
      preview: {
        select: { media: 'items.0', items: 'items' },
        prepare: ({ media, items }) => ({ title: `Mixed media (${Array.isArray(items) ? items.length : 0})`, media }),
      },
    }),
  ],
})
