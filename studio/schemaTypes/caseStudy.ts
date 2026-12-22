import { defineField, defineType } from 'sanity'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import { pageSectionsField } from './pageSections'
import { ColorPickerInput } from '../components/ColorPickerInput'

const HEX_COLOUR = /^#[0-9a-f]{6}$/i
// True once a case study is built with the ordered "Page content" list. The older
// separate paragraph and image fields are then not used by the page, so they hide.
const usesPageContent = (document: unknown) => {
  const sections = (document as { pageSections?: unknown[] } | undefined)?.pageSections
  return Array.isArray(sections) && sections.length > 0
}
// How bright a colour is, 0 (black) to 1 (white).
const brightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export default defineType({
  name: 'caseStudy',
  title: 'Case Study',
  type: 'document',
  orderings: [orderRankOrdering],
  preview: {
    select: {
      title: 'client',
      sector: 'sector',
      customSector: 'customSector',
      workPageOrder: 'workPageOrder',
      legacyOrder: 'order',
    },
    prepare({title, sector, customSector, workPageOrder, legacyOrder}) {
      const displaySector = (sector === 'Other' && customSector) ? customSector.trim() : sector
      const sequence = workPageOrder ?? legacyOrder
      return {
        title,
        subtitle: sequence === undefined ? displaySector : `Work page #${sequence}${displaySector ? ` · ${displaySector}` : ''}`,
      }
    },
  },
  fieldsets: [
    { name: 'featuredSet', title: 'Featured on the Work page', options: { collapsible: true, collapsed: false } },
    { name: 'pageColours', title: 'Page colours (optional — leave on automatic to keep the current look)', options: { collapsible: true, collapsed: false } },
    // Same order as the case study page on the website, top to bottom.
    { name: 'sectorLabel', title: '1. Sector label (small pill above the hero banner)', options: { collapsible: true, collapsed: false } },
    { name: 'hero', title: '2. Hero banner', options: { collapsible: true, collapsed: false } },
    { name: 'titleLabels', title: '3. Role labels and title', options: { collapsible: true, collapsed: false } },
    { name: 'gallery', title: '4. Gallery heading (shown above the paragraphs and images)', options: { collapsible: true, collapsed: false } },
    { name: 'storyText', title: 'Work page card text, and older paragraph fields', options: { collapsible: true, collapsed: false } },
    { name: 'videos', title: '7. Videos', options: { collapsible: true, collapsed: false } },
    { name: 'outcome', title: '8. Outcome and website button', options: { collapsible: true, collapsed: false } },
    { name: 'seo', title: '11. SEO (Google)', options: { collapsible: true, collapsed: true } },
    { name: 'listing', title: '12. Work page listing & setup', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    orderRankField({ type: "caseStudy" }),
    defineField({
      name: 'featured',
      fieldset: 'featuredSet',
      title: 'Feature this case study',
      type: 'boolean',
      description: 'Turn on to show this case study large at the top of the Work page. If no case study is switched on, the newest one is featured automatically. Keep it on for one case study at a time.',
      initialValue: false,
      validation: (Rule) =>
        Rule.custom(async (value, context) => {
          if (!value) return true
          const id = (context.document?._id || '').replace(/^drafts\./, '')
          const others: string[] = await context
            .getClient({ apiVersion: '2024-05-27' })
            .fetch('*[_type == "caseStudy" && featured == true && !(_id in [$id, "drafts." + $id])].client', { id })
          const names = Array.from(new Set(others.filter(Boolean)))
          return names.length > 0
            ? `Also switched on for: ${names.join(', ')}. The newest of them is the one shown. Switch the others off to be sure.`
            : true
        }).warning(),
    }),
    defineField({
      name: 'pageBackgroundColor',
      fieldset: 'pageColours',
      title: '1. Background colour',
      type: 'string',
      description: 'The colour behind the whole page. Click the colour box for the full palette and the eyedropper. The paragraphs and names are white, so choose a dark colour. Automatic = the colour the website picks.',
      components: { input: ColorPickerInput },
      validation: (Rule) => [
        Rule.custom((value) => (!value || HEX_COLOUR.test(value) ? true : 'Use a colour code like #4c1f63')),
        Rule.custom((value) => (value && HEX_COLOUR.test(value) && brightness(value) > 0.18 ? 'This colour is light. The white text on the page may be hard to read.' : true)).warning(),
      ],
    }),
    defineField({
      name: 'titleColor',
      fieldset: 'pageColours',
      title: '2. Big headings colour',
      type: 'string',
      description: 'The large titles: the case study name at the top, the gallery heading, the video title, the outcome heading and the words "Project Architects". Automatic = white.',
      components: { input: ColorPickerInput },
      validation: (Rule) => Rule.custom((value) => (!value || HEX_COLOUR.test(value) ? true : 'Use a colour code like #ffffff')),
    }),
    defineField({
      name: 'headingColor',
      fieldset: 'pageColours',
      title: '3. Small headings and labels colour',
      type: 'string',
      description: 'The small capital headings (OVERVIEW, THE CHALLENGE, STRATEGY, EXECUTION), the label pills under the banner, the words CREDITS & ARCHITECTURE, and the job titles in Project Architects (Creative Direction, Strategy, Design). Automatic = the colour the website picks.',
      components: { input: ColorPickerInput },
      validation: (Rule) => Rule.custom((value) => (!value || HEX_COLOUR.test(value) ? true : 'Use a colour code like #d8b37c')),
    }),
    defineField({
      name: 'sector',
      fieldset: 'sectorLabel',
      title: 'Sector',
      type: 'string',
      description: 'Select the sector this case study belongs to. Choose "Other" if none fit.',
      options: {
        layout: 'dropdown',
        list: [
          'Architecture & Urban Design',
          'Education & Research Institutions',
          'Universities & Centres of Excellence',
          'Financial Services',
          'Food & Nutrition',
          'Ayurveda, Yoga & Wellness',
          'Personal Care & Beauty',
          'Mother & Baby Care',
          'Health & Medical',
          'Biotechnology',
          'Pharmaceutical',
          'Cognitive Science & Neuroscience',
          'Agri-tech',
          'Vertical / Urban Farming',
          'Environmental Science',
          'Sustainability & Conservation',
          'Renewable Energy',
          'EV & Clean Transport',
          'Advanced Manufacturing',
          '3D Printing',
          'Chemical Industries',
          'Nanotechnology',
          'Artificial Intelligence',
          'Emerging Technology',
          'Information Technology',
          'Defence',
          'Aviation & Aerospace',
          'Geology & Earth Sciences',
          'Sports & Fitness',
          'Fashion & Textile',
          'Consumer Products',
          'Public Policy & Think Tanks',
          'Media, Events & Knowledge Platforms',
          'Spiritual Tech / Faith Tech',
          'Other',
        ],
      },
    }),
    defineField({
      name: 'customSector',
      fieldset: 'sectorLabel',
      title: 'Custom Sector',
      type: 'string',
      description: 'Please specify the sector.',
      hidden: ({document}) => document?.sector !== 'Other',
    }),
    defineField({
      name: 'tags',
      fieldset: 'sectorLabel',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({
      name: 'bannerImage',
      fieldset: 'hero',
      title: 'Work Page Thumbnail (1600 x 1200 px — 4:3)',
      type: 'image',
      description: 'Thumbnail displayed on the "Our Work" grid. Upload at 1600 × 1200 px (4:3 landscape) for the best fit — the card crops to this ratio. Hotspot lets you control which part of the image stays centred.',
      options: { hotspot: true }
    }),
    defineField({
      name: 'bannerVideo',
      fieldset: 'hero',
      title: 'Work Page Banner Video (Fallback for Image)',
      type: 'file',
      options: { accept: 'video/*' },
      description: 'Upload a video to be used as the banner. If provided, the video will take precedence over the Banner Image.'
    }),
    defineField({
      name: 'roles',
      fieldset: 'titleLabels',
      title: 'Roles',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({
      name: 'client',
      fieldset: 'titleLabels',
      title: 'Client',
      type: 'string',
    }),
    defineField({
      name: 'reachHeading',
      fieldset: 'gallery',
      // Older duplicate of the gallery heading/subtext; shown only where it holds text.
      hidden: ({ value }) => !value,
      title: 'Gallery heading (older field — the page shows this one first)',
      type: 'string',
      description: 'Optional heading for the Snow Leopard-style interactive map/gallery section. Leave blank to hide the heading.'
    }),
    defineField({
      name: 'reachSubtext',
      fieldset: 'gallery',
      // Older duplicate of the gallery heading/subtext; shown only where it holds text.
      hidden: ({ value }) => !value,
      title: 'Gallery subtext (older field — the page shows this one first)',
      type: 'string',
      description: 'Optional subtext for the Snow Leopard-style interactive map/gallery section.'
    }),
    defineField({
      name: 'carouselTitle',
      fieldset: 'gallery',
      title: 'Gallery heading',
      type: 'string',
      description: 'Title shown above the image carousel on the case study page. Defaults to "The Unfolding Story".'
    }),
    defineField({
      name: 'carouselSubtext',
      fieldset: 'gallery',
      title: 'Gallery subtext (optional)',
      type: 'string',
      description: 'Subtitle shown below the gallery title. Defaults to "Scroll or drag to explore".'
    }),
    pageSectionsField,
    defineField({
      name: 'paragraphOrder',
      fieldset: 'storyText',
      hidden: ({ document }) => usesPageContent(document),
      title: 'Paragraph order on the page',
      type: 'array',
      description:
        'Optional. Add the paragraphs and drag them into the order you want them to appear on the page. Images are placed between them automatically. Leave empty to keep the standard order: Overview, Challenge, Strategy, Execution.',
      of: [
        {
          type: 'string',
          options: {
            list: [
              { title: 'Overview', value: 'overview' },
              { title: 'The Challenge', value: 'challenge' },
              { title: 'Strategy', value: 'strategy' },
              { title: 'Execution', value: 'execution' },
            ],
          },
        },
      ],
      validation: (Rule) => Rule.unique().max(4),
    }),
    defineField({
      name: 'overviewHeading',
      fieldset: 'storyText',
      hidden: ({ document }) => usesPageContent(document),
      title: 'Overview Heading',
      type: 'string',
      description: 'Defaults to "The Brand" if left blank.'
    }),
    defineField({
      name: 'overview',
      fieldset: 'storyText',
      hidden: ({ document }) => usesPageContent(document),
      title: 'Overview',
      type: 'text',
    }),
    defineField({
      name: 'challengeHeading',
      fieldset: 'storyText',
      hidden: ({ document }) => usesPageContent(document),
      title: 'Challenge Heading',
      type: 'string',
      description: 'Defaults to "The Challenge" if left blank.'
    }),
    defineField({
      name: 'challenge',
      fieldset: 'storyText',
      title: 'Short text on the Work page cards',
      description: 'The one or two lines shown under this case study on the Work page and in the header menu. On a case study that does not use the Page content list, it is also the Challenge paragraph on the page.',
      type: 'text',
    }),
    defineField({
      name: 'solution',
      fieldset: 'storyText',
      title: 'Strategy paragraph',
      description: 'Shown on the page as the Strategy paragraph. Hidden here when a Strategy is written in section 6, because the page then uses that one.',
      hidden: ({ document }) => usesPageContent(document) || Boolean((document?.fullStory as { strategy?: string } | undefined)?.strategy),
      type: 'text',
    }),
    defineField({
      name: 'fullStory',
      title: '6. Older images list, outcome numbers and second hero image',
      description: 'On a case study that uses the Page content list above, this box only holds the outcome numbers (shown in section 8) and the second hero image/video (the preview in the header Work menu). On other case studies it also holds the images list and the Execution paragraph.',
      type: 'object',
      fields: [
        // Second copies of Challenge and Strategy. The main ones are in section 5, so
        // these only show on the few case studies that already use them.
        defineField({ name: 'challenge', title: 'Challenge (page version)', type: 'text', description: 'This case study has a separate Challenge text for the page. It is shown on the page instead of the Challenge in section 5. Clear it to use the one in section 5.', hidden: ({ document, value }) => !value || usesPageContent(document) }),
        defineField({ name: 'strategy', title: 'Strategy (page version)', type: 'text', description: 'This case study keeps its Strategy paragraph here. It is the one shown on the page.', hidden: ({ document, value }) => !value || usesPageContent(document) }),
        defineField({ name: 'execution', title: 'Execution paragraph (optional)', type: 'text', rows: 3, hidden: ({ document }) => usesPageContent(document), description: 'Optional. Shown on the page after the Strategy paragraph. Leave empty if this case study has no Execution paragraph.' }),
        defineField({
          name: 'images',
          hidden: ({ document }) => usesPageContent(document),
          title: 'Gallery Media (Images, GIFs, Videos)',
          type: 'array',
          description: 'Supports static images, GIFs, and videos. For Masonry Grids (Arise/Leverage): Mix 1200x1200 and 1920x1080. For Carousels (Albatross): Strictly Portrait 1080x1440.',
          of: [
            {
              type: 'image',
              options: { hotspot: true },
              fields: [
                defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
                defineField({ name: 'caption', title: 'Caption', type: 'string' }),
              ],
            },
            {
              type: 'file',
              name: 'videoFile',
              title: 'Video File',
              options: { accept: 'video/*' },
              fields: [
                defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
                defineField({ name: 'caption', title: 'Caption', type: 'string' }),
              ],
            },
            {
              type: 'object',
              name: 'galleryText',
              title: 'Paragraph (text between images)',
              fields: [
                defineField({ name: 'heading', title: 'Small heading (optional)', type: 'string' }),
                defineField({ name: 'text', title: 'Paragraph text', type: 'text', rows: 8, validation: (Rule) => Rule.required() }),
              ],
              preview: {
                select: { heading: 'heading', text: 'text' },
                prepare: ({ heading, text }) => ({ title: heading ? `Paragraph: ${heading}` : 'Paragraph', subtitle: text }),
              },
            },
            {
              type: 'object',
              name: 'videoLinkRow',
              title: 'Row of video links (Instagram, YouTube, Vimeo)',
              fields: [
                defineField({
                  name: 'links',
                  title: 'Video links, left to right',
                  type: 'array',
                  description: 'Paste 1 to 6 links. They appear side by side in this order, at this position in the gallery.',
                  of: [{ type: 'url' }],
                  validation: (Rule) => Rule.min(1).max(6),
                }),
              ],
              preview: {
                select: { links: 'links' },
                prepare: ({ links }) => ({
                  title: `Row of video links (${Array.isArray(links) ? links.length : 0})`,
                  subtitle: Array.isArray(links) ? links.join('  ·  ') : '',
                }),
              },
            }
          ],
        }),
        defineField({
          name: 'stats',
          title: 'Stats',
          type: 'array',
          of: [
            {
              type: 'object',
              name: 'statItem',
              fields: [
                defineField({ name: 'label', title: 'Label', type: 'string' }),
                defineField({ name: 'value', title: 'Value', type: 'string' }),
              ],
            },
          ],
        }),
        defineField({
          name: 'storyChapters',
          // Not shown anywhere on the website. Hidden from the form; stored content is kept.
          hidden: true,
          title: 'Story Chapters (Narrative Gallery)',
          type: 'array',
          description: 'Used for narrative-driven galleries like Back To Roots.',
          of: [
            {
              type: 'object',
              name: 'storyChapter',
              fields: [
                defineField({ name: 'chapterLabel', title: 'Chapter Label (e.g. "Chapter 1", "Phase One")', type: 'string' }),
                defineField({ name: 'title', title: 'Chapter Title', type: 'string' }),
                defineField({ name: 'description', title: 'Chapter Description', type: 'text' }),
                defineField({ 
                  name: 'image', 
                  title: 'Chapter Image', 
                  type: 'image',
                  description: 'Recommended dimensions: 1600x1200px (4:3) or 1440x1920px (3:4). Supports both Portrait and Landscape. The UI will automatically adjust to prevent cropping.'
                }),
                defineField({ 
                  name: 'video', 
                  title: 'Chapter Video (Fallback for Image)', 
                  type: 'file',
                  options: { accept: 'video/*' },
                  description: 'If provided, this video takes precedence over the Chapter Image.'
                })
              ]
            }
          ]
        }),
        defineField({ 
          name: 'heroImg', 
          title: 'Hero Image (2560 x 1440 px)', 
          type: 'image',
          description: 'Spans the top of the case study. Recommended size: 2560 x 1440 px (16:9 Landscape).' 
        }),
        defineField({ 
          name: 'heroVideo', 
          title: 'Hero Video (Fallback for Image)', 
          type: 'file',
          // No case study uses this; the hero video belongs in section 2. Shown only if it ever holds a file.
          hidden: ({ value }) => !value,
          options: { accept: 'video/*' },
          description: 'Spans the top of the case study. If provided, this video takes precedence over the Hero Image.' 
        }),
      ],
    }),
    defineField({
      name: 'strategyHeading',
      title: 'Strategy Heading',
      type: 'string',
      description: 'Label above the first solution paragraph. Leave blank for "Strategy".'
    }),
    defineField({
      name: 'executionHeading',
      title: 'Execution Heading',
      type: 'string',
      description: 'Label above the second solution paragraph. Leave blank for "Execution".'
    }),
    defineField({
      name: 'solutionHeading',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Solution Heading',
      type: 'string',
      description: 'Defaults to "The PBH Solution" if left blank.'
    }),
    defineField({
      name: 'deliverablesHeading',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Deliverables Heading',
      type: 'string',
      description: 'Defaults to "Core Deliverables" if left blank.'
    }),
    defineField({
      name: 'preVideoMedia',
      fieldset: 'videos',
      title: '🖼️ Pre-Video Hero Media (Optional)',
      type: 'object',
      description: 'Optional. Click to open. A full-width image, GIF or video that sits right above the video section.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'mediaType',
          title: 'Media Type',
          type: 'string',
          options: {
            list: [
              { title: 'Image / GIF', value: 'image' },
              { title: 'Video File (MP4/WebM)', value: 'video' },
            ],
            layout: 'radio',
          },
          initialValue: 'image',
        }),
        defineField({
          name: 'image',
          title: 'Image or GIF',
          type: 'image',
          options: { hotspot: true, accept: 'image/*' },
          description: 'Recommended dimensions: 2560x1440px (16:9). Upload a JPG, PNG, WebP, or GIF file.',
          hidden: ({ parent }) => parent?.mediaType === 'video',
        }),
        defineField({
          name: 'video',
          title: 'Video File',
          type: 'file',
          options: { accept: 'video/mp4,video/webm' },
          description: 'Upload an MP4 or WebM video file. It will autoplay muted and loop.',
          hidden: ({ parent }) => parent?.mediaType !== 'video',
        }),
        defineField({
          name: 'alt',
          title: 'Alt Text / Caption (Optional)',
          type: 'string',
        }),
      ],
    }),
    // Keep old field name as hidden alias for backward compat
    defineField({
      name: 'preVideoImage',
      fieldset: 'videos',
      title: 'Pre-Video Image (Legacy)',
      type: 'image',
      options: { hotspot: true },
      hidden: true,
    }),
    defineField({
      name: 'videoSection',
      fieldset: 'videos',
      title: '📽️ Add Simple Video (Square/Rectangle)',
      type: 'object',
      description: 'Optional. Click to open. Use this to add a standard video to the case study.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'videoTitle',
          title: 'Preface Title (Fallback)',
          type: 'string',
          description: 'Optional title for the Kanti-style video preface when the first video has no title.',
        }),
        defineField({
          name: 'videoSubtitle',
          title: 'Preface Subtitle (Fallback)',
          type: 'string',
          description: 'Optional subtitle for the Kanti-style video preface when the first video has no subtitle.',
        }),
        defineField({
          name: 'thumbnail',
          title: 'Preface Thumbnail (Fallback)',
          type: 'image',
          options: { hotspot: true },
          description: 'Optional circular preface image when the first video has no thumbnail.',
        }),
        defineField({
          name: 'videos',
          title: 'Videos',
          type: 'array',
          description: 'Add your videos here. They will appear as circles that expand to fullscreen. 1 video = Centered. 2+ = Side-by-Side.',
          of: [
            {
              type: 'object',
              validation: (Rule) =>
                Rule.custom((value) => {
                  if (!value?.videoUrl && !value?.videoFile) {
                    return 'Add a Video Embed URL or Uploaded Video, or remove this empty video row.'
                  }
                  return true
                }),
              fields: [
                defineField({ name: 'videoTitle', title: 'Video Title', type: 'string' }),
                defineField({ name: 'videoSubtitle', title: 'Video Subtitle', type: 'string' }),
                defineField({ 
                  name: 'thumbnail', 
                  title: 'Thumbnail (Square)', 
                  type: 'image', 
                  options: { hotspot: true },
                  description: 'Recommended dimensions: 1200x1200px (1:1 aspect ratio).'
                }),
                defineField({ name: 'videoUrl', title: 'Video Embed URL', type: 'url' }),
                defineField({ name: 'videoFile', title: 'Uploaded Video', type: 'file', options: { accept: 'video/*' } }),
              ]
            }
          ]
        })
      ]
    }),
    defineField({
      name: 'videoHero',
      fieldset: 'videos',
      title: '🎬 Add Cinematic Fullscreen Video (Premium)',
      type: 'object',
      description: 'Optional. Click to open. Use this for massive screen-spanning videos like Arise Ventures.',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: 'enabled',
          title: 'Enabled',
          type: 'boolean',
          description: 'If off, this section renders nothing at all (no DOM, no spacing).',
          initialValue: false,
        }),
        defineField({
          name: 'backgroundColor',
          title: 'Background Color',
          type: 'string',
          description: 'Hex color for the section background, e.g. #010836.',
        }),
        defineField({
          name: 'backgroundText',
          title: 'Oversized Background Text',
          type: 'string',
          description: 'Large text behind the video (usually the case study name). Defaults to the client name.',
        }),
        defineField({
          name: 'videoTitle',
          title: 'Preface Title (Fallback)',
          type: 'string',
          description: 'Optional title for the Kanti-style video preface when the first video has no title.',
        }),
        defineField({
          name: 'videoSubtitle',
          title: 'Preface Subtitle (Fallback)',
          type: 'string',
          description: 'Optional subtitle for the Kanti-style video preface when the first video has no subtitle.',
        }),
        defineField({
          name: 'thumbnail',
          title: 'Preface Thumbnail (Fallback)',
          type: 'image',
          options: { hotspot: true },
          description: 'Optional circular preface image when the first video has no thumbnail.',
        }),
        defineField({
          name: 'videos',
          title: 'Videos',
          type: 'array',
          description: 'Add your videos here. 1 video = Centered. 2+ videos = Side-by-Side.',
          of: [
            {
              type: 'object',
              validation: (Rule) =>
                Rule.custom((value) => {
                  if (!value?.embedUrl && !value?.uploadedVideo) {
                    return 'Add an Embed URL or Uploaded Video, or remove this empty video row.'
                  }
                  return true
                }),
              fields: [
                defineField({ name: 'videoTitle', title: 'Video Title', type: 'string' }),
                defineField({ name: 'videoSubtitle', title: 'Video Subtitle', type: 'string' }),
                defineField({ 
                  name: 'thumbnail', 
                  title: 'Thumbnail (1200 x 1200 px Square)', 
                  type: 'image', 
                  options: { hotspot: true },
                  description: 'Must be exactly Square (1200 x 1200 px).'
                }),
                defineField({ name: 'embedUrl', title: 'Embed URL', type: 'url' }),
                defineField({ name: 'uploadedVideo', title: 'Uploaded Video', type: 'file', options: { accept: 'video/*' } }),
              ]
            }
          ]
        }),
      ],
    }),
    defineField({
      name: 'outcomeHeading',
      fieldset: 'outcome',
      title: 'Outcome Section Heading',
      type: 'string',
      description: 'Optional heading shown near the end of Snow Leopard-style case studies. Leave blank to hide this section heading.'
    }),
    defineField({
      name: 'outcomeText',
      fieldset: 'outcome',
      title: 'Outcome Section Body',
      type: 'text',
      description: 'Optional body copy shown near the end of Snow Leopard-style case studies. Leave blank to hide the outcome copy.'
    }),
    defineField({
      name: 'results',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Results',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({
      name: 'websiteLink',
      fieldset: 'outcome',
      title: 'Website button (optional)',
      type: 'object',
      description: 'A button shown just above the team credits that opens the client\'s website in a new tab. Leave the link empty to hide it.',
      fields: [
        defineField({ name: 'label', title: 'Button text', type: 'string', description: 'Today: Check out the website' }),
        defineField({ name: 'url', title: 'Website link', type: 'url', description: 'For example https://cepora.iitd.ac.in' }),
      ],
    }),
    defineField({
      name: 'teamCredits',
      title: '9. Team credits',
      type: 'object',
      description:
        'The people who worked on this project. Shown as a credits section at the bottom of the case study. Add as many members as you like — each has an editable Name and Title/Role.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: 'heading',
          title: 'Section Heading',
          type: 'string',
          initialValue: 'The Minds Behind the Magic',
        }),
        defineField({
          name: 'subtext',
          title: 'Subtext (optional)',
          type: 'string',
        }),
        defineField({
          name: 'members',
          title: 'Team Members',
          type: 'array',
          of: [
            {
              type: 'object',
              name: 'member',
              title: 'Member',
              fields: [
                {
                  name: 'name',
                  title: 'Name',
                  type: 'string',
                  validation: (Rule) => Rule.required(),
                },
                {name: 'title', title: 'Title / Role', type: 'string'},
              ],
              preview: {
                select: {title: 'name', subtitle: 'title'},
              },
            },
          ],
        }),
      ],
    }),
    defineField({
      name: 'pageFaqs',
      title: '10. FAQs for this case study',
      type: 'array',
      description: 'Select 5-8 specific FAQs related to this case study. If left blank, the global FAQs will be used.',
      of: [{type: 'reference', to: [{type: 'faq'}]}]
    }),
    defineField({
      name: 'seoTitle',
      fieldset: 'seo',
      title: 'SEO Title',
      type: 'string',
      description: 'Format: Primary Keyword + Use Case / Buyer Intent + Location. Max 60 characters.',
      validation: Rule => Rule.max(60).warning('SEO Titles should be under 60 characters for best Google display.')
    }),
    defineField({
      name: 'metaDescription',
      fieldset: 'seo',
      title: 'Meta Description',
      type: 'text',
      description: 'One sentence. No keyword stuffing. Keep it under 155 characters.',
      validation: Rule => Rule.max(155).warning('Meta descriptions should be under 155 characters.')
    }),
    defineField({
      name: 'focusKeyword',
      fieldset: 'seo',
      title: 'Primary Keyword',
      type: 'string',
      description: 'The single phrase this page must rank for.'
    }),
    defineField({
      name: 'workPageOrder',
      fieldset: 'listing',
      title: 'Work Page Position',
      type: 'number',
      description:
        'Controls the sequence on the Work page. Lower numbers appear first. Leave blank to use the legacy display order and then the draggable Sanity order.',
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: 'order',
      fieldset: 'listing',
      title: 'Legacy Display Order (Fallback)',
      type: 'number',
      description:
        'Older ordering field kept so the current Work page order does not jump. Use Work Page Position for new sequencing changes.',
    }),
    defineField({
      name: 'id',
      fieldset: 'listing',
      title: 'Id',
      type: 'string',
    }),
    defineField({
      name: 'type',
      fieldset: 'listing',
      title: 'Type',
      type: 'string',
    }),
    defineField({
      name: 'route',
      fieldset: 'listing',
      title: 'Route',
      type: 'string',
    }),
    defineField({
      name: 'template',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Experience Template',
      type: 'string',
      description: 'Choose the visual layout template for this case study. If none is selected, the system will attempt to automatically route based on the client name.',
      options: {
        list: [
          { title: 'Arise Ventures (Modern & Technical)', value: 'arise' },
          { title: 'Sci-Art Saga / Snow Leopard (Abstract & Research)', value: 'snow-leopard' },
          { title: 'Param Innovation (Dark & Technical)', value: 'param' },
          { title: 'Back To Roots (Earthy & Grounded)', value: 'back-to-roots' },
          { title: 'Legacy (Classic PBH Layout)', value: 'legacy' },
          { title: 'Storytelling Corner (Editorial)', value: 'storytelling' }
        ],
      }
    }),
    defineField({
      name: 'colors',
      fieldset: 'listing',
      title: 'Colors',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({
      name: 'heroTypography',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Hero Typography',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Used for specialized hero sections (e.g. Leverage Edu letters)'
    }),
    defineField({
      name: 'worldMapImage',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: 'Planetary Swarm Background Map (Sci-Art Saga Template Only)',
      type: 'image',
      description: 'Upload a custom world map or background image for the planetary swarm component. If left blank, it will default to the standard globe map.',
      options: { hotspot: true }
    }),
    defineField({
      name: 'firefoxSections',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: '🦊 Firefox Editorial Sections (Firefox Only)',
      type: 'array',
      description: 'Optional content blocks for the Firefox case study. Each section has a title, body, images, layout variant, and section type. Only used by the Firefox experience template.',
      of: [
        {
          type: 'object',
          name: 'firefoxSection',
          title: 'Section',
          fields: [
            defineField({ name: 'sectionType', title: 'Section Type', type: 'string', options: { list: ['intro', 'challenge', 'outcome', 'strategy', 'insightMapping', 'themeMapping', 'sciart', 'closing', 'finalOutcome'] } }),
            defineField({ name: 'title', title: 'Section Title', type: 'string' }),
            defineField({ name: 'body', title: 'Section Body', type: 'text' }),
            defineField({ name: 'layoutVariant', title: 'Layout Variant', type: 'string', options: { list: ['text-first', 'visual-first', 'text-left-image-right', 'text-right-image-left', 'full-width-visual'] }, initialValue: 'text-first' }),
            defineField({
              name: 'images',
              title: 'Section Images',
              type: 'array',
              of: [{ type: 'image', options: { hotspot: true }, fields: [defineField({ name: 'alt', title: 'Alt Text', type: 'string' }), defineField({ name: 'caption', title: 'Caption', type: 'string' })] }]
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'sectionType' } }
        }
      ],
    }),
    defineField({
      name: 'firefoxAssets',
      // Not shown anywhere on the website. Hidden from the form; stored content is kept.
      hidden: true,
      title: '🦊 Firefox Assets (Strict UI Mapping)',
      type: 'object',
      description: 'Upload exactly the images needed for the Firefox UI layout. Leave empty to fallback to default static assets.',
      fields: [
        defineField({ name: 'imgStrategy', title: 'Strategy / Observation Map (1 Image) [Rec: 16:9, e.g. 1920x1080]', type: 'image', options: { hotspot: true } }),
        defineField({ name: 'imgInsight', title: 'Insight Mapping (1 Image) [Rec: 16:9, e.g. 1920x1080]', type: 'image', options: { hotspot: true } }),
        defineField({ name: 'imgTheme', title: 'Theme Mapping (1 Image) [Rec: 16:9, e.g. 1920x1080]', type: 'image', options: { hotspot: true } }),
        defineField({ name: 'imgStargazerSketch', title: 'Standalone Stargazer Sketch (1 Image) [Rec: 16:9, e.g. 1920x1080]', type: 'image', options: { hotspot: true } }),
        defineField({
          name: 'sketchesGrid',
          title: '4-Image Sketches Masonry Grid (Exactly 4 Images) [Rec: 4:3 or Square, e.g. 1440x1080]',
          type: 'array',
          validation: (Rule) => Rule.max(4),
          of: [{ type: 'image', options: { hotspot: true } }]
        }),
        defineField({
          name: 'dreamerImages',
          title: 'Dreamer World (2 Images: Left & Right) [Rec: 4:3 or Square, e.g. 1440x1080]',
          type: 'array',
          validation: (Rule) => Rule.max(2),
          of: [{ type: 'image', options: { hotspot: true } }]
        }),
        defineField({
          name: 'stargazerImages',
          title: 'Stargazer World (2 Images: Left & Right) [Rec: 4:3 or Square, e.g. 1440x1080]',
          type: 'array',
          validation: (Rule) => Rule.max(2),
          of: [{ type: 'image', options: { hotspot: true } }]
        }),
        defineField({
          name: 'stellarImages',
          title: 'Stellar World (2 Images: Left & Right) [Rec: 4:3 or Square, e.g. 1440x1080]',
          type: 'array',
          validation: (Rule) => Rule.max(2),
          of: [{ type: 'image', options: { hotspot: true } }]
        }),
        defineField({
          name: 'ecosystemImages',
          title: 'Ecosystem (3 Images) [Rec: 4:3 or Square, e.g. 1440x1080]',
          type: 'array',
          validation: (Rule) => Rule.max(3),
          of: [{ type: 'image', options: { hotspot: true } }]
        })
      ]
    }),
  ],
  preview: {
    select: {
      title: 'client',
      subtitle: 'challenge',
      media: 'bannerImage'
    }
  }
})
