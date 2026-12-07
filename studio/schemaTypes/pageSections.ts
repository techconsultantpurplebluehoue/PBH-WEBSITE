import { defineField, defineArrayMember } from 'sanity'

const altAndCaption = [
  defineField({ name: 'alt', title: 'Alt text (describes the picture)', type: 'string' }),
  defineField({ name: 'caption', title: 'Caption', type: 'string' }),
]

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
  title: '★ Page sections — build the page in your own order',
  type: 'array',
  description:
    'Optional. Click "Add item" and pick Paragraph, Image, Images, Video, Videos or Mixed media. Drag a section to move it. To add one in between, open the ⋮ menu on a section and choose "Add item before" or "Add item after". When this list has sections, the page shows them in this order instead of the standard Paragraphs and Gallery below. Leave it empty to keep the page as it is.',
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
      fields: [
        defineField({ name: 'file', title: 'Upload a video', type: 'file', options: { accept: 'video/*' } }),
        defineField({ name: 'link', title: 'Or paste a YouTube / Vimeo link', type: 'url', description: 'Used only when no video is uploaded above.' }),
        defineField({ name: 'alt', title: 'What the video shows (optional)', type: 'string' }),
      ],
      preview: {
        select: { alt: 'alt', link: 'link', filename: 'file.asset.originalFilename' },
        prepare: ({ alt, link, filename }) => ({ title: 'Video', subtitle: alt || filename || link }),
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
      name: 'mixedMediaBlock',
      title: 'Mixed media (images, GIFs and videos together)',
      fields: [
        defineField({ name: 'items', title: 'Images, GIFs and videos', type: 'array', of: [imageMember, videoMember], validation: (Rule) => Rule.min(1) }),
      ],
      preview: {
        select: { media: 'items.0', items: 'items' },
        prepare: ({ media, items }) => ({ title: `Mixed media (${Array.isArray(items) ? items.length : 0})`, media }),
      },
    }),
  ],
})
