import { defineField, defineType } from 'sanity'
import { SettingsGroupInput } from '../components/SettingsGroupInput'
import { siteTextFields } from './siteTextFields'

const DEFAULT_STORY_CHAPTERS = [
  {
    _key: 'seed',
    _type: 'object',
    title: 'The Seed',
    description: 'Every brand begins as a single idea, planted deep.',
  },
  {
    _key: 'soil',
    _type: 'object',
    title: 'The Soil',
    description: 'Nurtured by heritage, grounded in meaning.',
  },
  {
    _key: 'first-light',
    _type: 'object',
    title: 'First Light',
    description: 'A visual language breaks through the surface.',
  },
  {
    _key: 'taking-root',
    _type: 'object',
    title: 'Taking Root',
    description: 'Identity spreads, steady and deliberate.',
  },
  {
    _key: 'bloom',
    _type: 'object',
    title: 'The Bloom',
    description: 'Form and feeling flourish into one.',
  },
  {
    _key: 'harvest',
    _type: 'object',
    title: 'The Harvest',
    description: 'A story ready to be shared with the world.',
  },
  {
    _key: 'full-circle',
    _type: 'object',
    title: 'Full Circle',
    description: 'Rooted in the past, reaching for tomorrow.',
  },
]

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  components: { input: SettingsGroupInput },
  initialValue: {
    defaultStoryChapters: DEFAULT_STORY_CHAPTERS,
    journalPage: {
      header: 'The Journal.',
      subtext: 'Essays, frameworks, and perspectives on building brands that matter.',
      tabs: ['All Perspectives', 'Frameworks', 'Culture', 'Design Systems'],
      emptyState: 'No articles found in this category.',
      newsletter: {
        title: 'Get insights in your inbox.',
        subtext: 'Join innovators receiving our monthly digest on brand strategy, SciArt philosophy, and design thinking.',
        placeholder: 'Email Address',
        buttonText: 'Subscribe',
      },
      articlePage: {
        backToLabel: 'Back to Journal',
        byLabel: 'By',
        moreFromLabel: 'More from the Journal',
      }
    },
  },
  groups: [
    // Same order as the website's own menu.
    { name: 'homeTop', title: 'Home: top boxes' },
    { name: 'homeWork', title: 'Home: Selected Work' },
    { name: 'homeStory', title: 'Home: Our Story photos' },
    { name: 'home', title: 'Home: other text' },
    { name: 'clients', title: 'Our Partners logos' },
    { name: 'work', title: 'Work' },
    { name: 'caseStudies', title: 'Case Study Labels' },
    { name: 'services', title: 'Services' },
    { name: 'about', title: 'About Us' },
    { name: 'method', title: 'Method' },
    { name: 'story', title: 'Our Story' },
    { name: 'team', title: 'Team' },
    { name: 'journal', title: 'Journal' },
    { name: 'footer', title: 'Footer & Contact' },
    { name: 'assessment', title: 'Blueprint / Assessment' },
    { name: 'navigation', title: 'Menu & Misc' },
    { name: 'forms', title: 'Forms & Pop-ups' },
    { name: 'buttons', title: 'Buttons used on many pages' },
    { name: 'cookies', title: 'Cookie banner' },
    { name: 'legal', title: 'Privacy, Cookie & Terms pages' },
    { name: 'copy', title: 'Global UI Copy' },
  ],
  fields: [
    // ── TEXT SECTIONS (menu, footer, contact, labels…) built from src/lib/siteTextRegistry.js ──
    ...siteTextFields,

    // ── HOME PAGE: TOP BOXES (hero bento) ──
    defineField({
      name: 'homeHero',
      title: 'Top of the home page (the 8 boxes)',
      description:
        'Everything in the boxes at the very top of the home page. Leave any field empty to keep what the website shows today.',
      type: 'object',
      group: 'homeTop',
      options: { collapsible: false },
      fieldsets: [
        { name: 'headline', title: 'Big purple box (top left)', options: { collapsible: false } },
        { name: 'small', title: 'Small boxes', options: { collapsible: false } },
      ],
      fields: [
        defineField({ name: 'eyebrow', title: 'Small badge above the headline', description: 'Today: STRATEGY · STORY · SYSTEMS', type: 'string', fieldset: 'headline' }),
        defineField({ name: 'line1', title: 'Headline line 1', description: 'Today: Breakthroughs', type: 'string', fieldset: 'headline', validation: (Rule) => Rule.max(22).warning('Long lines make the headline smaller.') }),
        defineField({ name: 'line2', title: 'Headline line 2', description: 'Today: happen when we', type: 'string', fieldset: 'headline', validation: (Rule) => Rule.max(22).warning('Long lines make the headline smaller.') }),
        defineField({ name: 'line3', title: 'Headline line 3 (shown in italics)', description: 'Today: move as one.', type: 'string', fieldset: 'headline', validation: (Rule) => Rule.max(22).warning('Long lines make the headline smaller.') }),
        defineField({
          name: 'projects',
          title: 'Project boxes (4)',
          description:
            'In order: 1 = large box top right · 2 = large box bottom left · 3 = middle box (above "Explore Our Work") · 4 = box bottom right. Drag to reorder. Clicking a box opens the chosen case study.',
          type: 'array',
          validation: (Rule) => Rule.max(4).error('There are exactly 4 project boxes.'),
          of: [
            {
              type: 'object',
              name: 'heroProject',
              title: 'Project box',
              fields: [
                defineField({ name: 'caseStudy', title: 'Case study', description: 'The case study this box opens.', type: 'reference', to: [{ type: 'caseStudy' }], validation: (Rule) => Rule.required() }),
                defineField({ name: 'title', title: 'Title on the box (optional)', description: 'Leave empty to use the case study\'s client name.', type: 'string' }),
                defineField({ name: 'image', title: 'Picture (desktop)', description: 'Landscape picture. Leave empty to keep the current one.', type: 'image', options: { hotspot: true } }),
                defineField({ name: 'mobileImage', title: 'Picture (mobile, optional)', description: 'Used on phones. Leave empty to use the desktop picture.', type: 'image', options: { hotspot: true } }),
              ],
              preview: {
                select: { title: 'title', client: 'caseStudy.client', media: 'image' },
                prepare: ({ title, client, media }: any) => ({ title: title || client || 'Choose a case study', media }),
              },
            },
          ],
        }),
        defineField({ name: 'exploreLabel', title: '"Explore Our Work" box text', description: 'Today: Explore Our Work', type: 'string', fieldset: 'small' }),
        defineField({ name: 'routesLabel', title: 'Number box label', description: 'Today: BRAND ROUTES. The number counts the services automatically.', type: 'string', fieldset: 'small' }),
        defineField({ name: 'sciArtLabel', title: '"Sci + Art" box text', description: 'Today: Sci + Art', type: 'string', fieldset: 'small' }),
      ],
    }),

    // ── HOME PAGE: SELECTED WORK ──
    defineField({
      name: 'homeSelectedWork',
      title: 'Selected Work cards',
      description:
        'The case study cards in the "Selected Work" section, in order (3 per row). Drag to reorder. Leave the list empty to keep the cards shown today.',
      type: 'array',
      group: 'homeWork',
      of: [
        {
          type: 'object',
          name: 'selectedWorkCard',
          title: 'Card',
          fields: [
            defineField({ name: 'caseStudy', title: 'Case study', type: 'reference', to: [{ type: 'caseStudy' }], validation: (Rule) => Rule.required() }),
            defineField({ name: 'title', title: 'Title on the card (optional)', description: 'Leave empty to use the case study\'s client name.', type: 'string' }),
            defineField({ name: 'image', title: 'Picture', description: 'Shape 4:3 (e.g. 1600 × 1200). Leave empty to use the case study\'s own picture.', type: 'image', options: { hotspot: true } }),
          ],
          preview: {
            select: { title: 'title', client: 'caseStudy.client', media: 'image' },
            prepare: ({ title, client, media }: any) => ({ title: title || client || 'Choose a case study', media }),
          },
        },
      ],
    }),
    defineField({ name: 'homeViewCaseStudyLabel', title: 'Card button text', description: 'Today: View Case Study', type: 'string', group: 'homeWork' }),

    // ── HOME PAGE: OUR STORY PHOTOS ──
    defineField({ name: 'homeStoryTitle', title: 'Section title', description: 'Today: Our Story', type: 'string', group: 'homeStory' }),
    defineField({ name: 'homeStoryButton', title: 'Link text (top right)', description: 'Today: Our Story', type: 'string', group: 'homeStory' }),
    defineField({
      name: 'homeStoryGallery',
      title: 'Photos (7)',
      description:
        'The photo collage. Layout, in order: top row = 1 (left), 2 (wide, middle), 3 (right); bottom row = 7 (left), 4, 5, 6. Drag to reorder. Any place you leave empty keeps today\'s photo.',
      type: 'array',
      group: 'homeStory',
      validation: (Rule) => Rule.max(7).error('The collage has 7 places.'),
      options: { layout: 'grid' },
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Short description (for accessibility)', type: 'string' })],
        },
      ],
    }),

    // ── HOME PAGE: OTHER ──
    defineField({ name: 'homeHeroTitle', hidden: true, /* old hero; not shown on the website. See "Home: top boxes". */ title: 'Hero Title (old)', type: 'string', group: 'home' }),
    defineField({ name: 'homeHeroSubtitle', hidden: true, /* not shown on the website */ title: 'Hero Subtitle (old)', type: 'text', group: 'home' }),
    defineField({ name: 'homeExploreButton', hidden: true, /* moved to homeHero.exploreLabel; still used as fallback */ title: 'Explore Button', type: 'string', group: 'home' }),
    defineField({ name: 'marqueeText', hidden: true, /* not shown on the website */ title: 'Marquee Text', type: 'string', group: 'home' }),
    defineField({ name: 'assessmentButton', hidden: true, /* not used by the website; stored content kept */ title: 'Assessment Button', type: 'string', group: 'home' }),
    defineField({ name: 'homeSection3Subtitle', hidden: true, /* not shown on the website */ title: 'Section 3 Subtitle (Old vs New Way)', type: 'text', group: 'home' }),
    defineField({
      name: 'homePage',
      title: 'Home Page — Section Copy & Labels',
      type: 'object',
      group: 'home',
      description: 'All remaining editable text on the home page. Leave a field blank to use the built-in default.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'heroEyebrow', hidden: true, /* moved to homeHero.eyebrow; still used as fallback */ title: 'Hero — Eyebrow Badge', type: 'string' }),
        defineField({ name: 'problemTitle', title: 'Problem Section — Title', type: 'string' }),
        defineField({ name: 'problemTitleItalic', title: 'Problem Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'problemBody', title: 'Problem Section — Body', type: 'text' }),
        defineField({ name: 'modelTitle', hidden: true, /* section not on the website */ title: 'New Model Section — Title', type: 'string' }),
        defineField({ name: 'modelTitleItalic', hidden: true, /* section not on the website */ title: 'New Model Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'oldWayLabel', hidden: true, /* section not on the website */ title: 'Old Way — Label', type: 'string' }),
        defineField({ name: 'pbhWayLabel', hidden: true, /* section not on the website */ title: 'PBH Way — Label', type: 'string' }),
        defineField({ name: 'exploreRouteLabel', title: 'Service Card — Button Label', type: 'string' }),
        defineField({ name: 'howItWorksTitle', hidden: true, /* section not on the website */ title: 'How It Works — Title', type: 'string' }),
        defineField({ name: 'howItWorksTitleItalic', hidden: true, /* section not on the website */ title: 'How It Works — Title (italic part)', type: 'string' }),
        defineField({ name: 'selectedWorkTitle', title: 'Selected Work — Title', type: 'string' }),
        defineField({ name: 'selectedWorkTitleItalic', title: 'Selected Work — Title (italic part)', type: 'string' }),
        defineField({ name: 'selectedWorkCta', title: 'Selected Work — Link Label', type: 'string' }),
        defineField({ name: 'journalTitle', title: 'Journal Section — Title', type: 'string' }),
        defineField({ name: 'journalTitleItalic', title: 'Journal Section — Title (italic part)', type: 'string' }),
        defineField({ name: 'journalCta', title: 'Journal Section — Link Label', type: 'string' }),
        defineField({ name: 'finalCtaEyebrow', title: 'Final CTA — Eyebrow', type: 'string' }),
        defineField({ name: 'finalCtaTitle', title: 'Final CTA — Title', type: 'string' }),
        defineField({ name: 'finalCtaTitleItalic', title: 'Final CTA — Title (italic part)', type: 'string' }),
        defineField({ name: 'finalCtaButton', title: 'Final CTA — Button', description: 'Today: Begin Brand Discovery', type: 'string' }),
        defineField({ name: 'partnersTitle', title: 'Our Partners — Heading', description: 'Today: Our Partners', type: 'string' }),
      ],
    }),
    defineField({ name: 'backToHomeLabel', title: 'Back-to-Home Button Label (all pages)', type: 'string', group: 'footer' }),
    // ── ABOUT US PAGE ──
    defineField({
      name: 'aboutPage',
      title: 'About Us Page Content',
      type: 'object',
      group: 'about',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'text' }),
        defineField({ name: 'visionLabel', title: 'Vision Label', type: 'string' }),
        defineField({ name: 'visionText', title: 'Vision Text', type: 'text' }),
        defineField({ name: 'missionLabel', title: 'Mission Label', type: 'string' }),
        defineField({ name: 'missionText', title: 'Mission Text', type: 'text' }),
        defineField({ name: 'purposeLabel', title: 'Purpose Label', type: 'string' }),
        defineField({ name: 'purposeText', title: 'Purpose Text', type: 'text' }),
        defineField({ name: 'philosophyLabel', title: 'Philosophy Label', type: 'string' }),
        defineField({ name: 'philosophyTitle', title: 'Philosophy Title', type: 'string' }),
        defineField({ name: 'philosophyText', title: 'Philosophy Text', type: 'text' }),
        defineField({ name: 'globalTitle', title: 'Global Section Title', type: 'text' }),
        defineField({ name: 'globalText', title: 'Global Section Text', type: 'text' }),
        defineField({ name: 'ctaButton', hidden: true, /* not shown; the About page button uses buttonsText.discovery */ title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── OUR STORY PAGE ──
    defineField({
      name: 'storyPage',
      title: 'Our Story Page Content',
      type: 'object',
      group: 'story',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'string' }),
        defineField({ name: 'sparkPara1', title: 'Spark Paragraph 1 (lead)', type: 'text' }),
        defineField({ name: 'sparkPara2', title: 'Spark Paragraph 2', type: 'text' }),
        defineField({ name: 'sparkPara3', title: 'Spark Paragraph 3', type: 'text' }),
        defineField({ name: 'sparkPara4', title: 'Spark Paragraph 4', type: 'text' }),
        defineField({ name: 'nameSectionTitle', title: 'Name Section Title', type: 'string' }),
        defineField({
          name: 'nameSectionMedia',
          title: 'Name Section Media Carousel',
          type: 'array',
          description: 'IMPORTANT: The dimension of the box on the website is 460x345 pixels (4:3 aspect ratio). Please add the video/gif/image according to these dimensions to prevent cropping or distortion.',
          of: [
            {
              type: 'object',
              fields: [
                defineField({
                  name: 'mediaType',
                  title: 'Media Type',
                  type: 'string',
                  options: {
                    list: [
                      { title: 'Image / GIF', value: 'image' },
                      { title: 'Video', value: 'video' },
                    ],
                    layout: 'radio',
                  },
                }),
                defineField({
                  name: 'image',
                  title: 'Image or GIF',
                  type: 'image',
                  description: 'Recommended dimensions: 800x800px (or similar 1:1 ratio) for the story grid mosaic.',
                  options: { hotspot: true },
                  hidden: ({ parent }) => parent?.mediaType === 'video',
                }),
                defineField({
                  name: 'video',
                  title: 'Video File',
                  type: 'file',
                  options: { accept: 'video/*' },
                  hidden: ({ parent }) => parent?.mediaType !== 'video',
                }),
                defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
              ],
              preview: {
                select: {
                  title: 'alt',
                  media: 'image',
                  mediaType: 'mediaType'
                },
                prepare({ title, media, mediaType }) {
                  return {
                    title: title || (mediaType === 'video' ? 'Video Media' : 'Image Media'),
                    media: media
                  }
                }
              }
            }
          ]
        }),
        defineField({ name: 'purpleLabel', title: 'Purple Label (Bold Text)', type: 'string' }),
        defineField({ name: 'purpleDesc', title: 'Purple Description', type: 'text' }),
        defineField({ name: 'blueLabel', title: 'Blue Label (Bold Text)', type: 'string' }),
        defineField({ name: 'blueDesc', title: 'Blue Description', type: 'text' }),
        defineField({ name: 'houseLabel', title: 'House Label (Bold Text)', type: 'string' }),
        defineField({ name: 'houseDesc', title: 'House Description', type: 'text' }),
        defineField({ name: 'ecosystemHighlightsTitle', title: 'Ecosystem Highlights Title', type: 'string' }),
        defineField({
          name: 'ecosystemHighlights',
          title: 'Ecosystem Highlights Carousel (Images/Videos)',
          description: 'Add images or videos that will loop in the 3D ribbon carousel under the Our Story section.',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'desc', title: 'Description', type: 'text' }),
                defineField({
                  name: 'image',
                  title: 'Image / Cover',
                  type: 'image',
                  description: 'Recommended dimensions: 1200x800px (or similar 3:2 ratio) for the ecosystem carousel.',
                  options: { hotspot: true }
                })
              ],
              preview: {
                select: {
                  title: 'title',
                  media: 'image'
                }
              }
            }
          ]
        }),
        defineField({
          name: 'timeline',
          title: 'Our Journey Timeline',
          description: 'The milestones displayed in the Our Journey section.',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'year', title: 'Year / Label', type: 'string' }),
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'description', title: 'Description', type: 'text' })
              ],
              preview: {
                select: {
                  title: 'title',
                  subtitle: 'year'
                }
              }
            }
          ]
        }),
        defineField({ name: 'lookingAheadTitle', title: 'Looking Ahead Title', type: 'string' }),
        defineField({ name: 'lookingAheadText', title: 'Looking Ahead Text', type: 'text' }),
        defineField({ name: 'ctaButton', title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── TEAM PAGE ──
    defineField({
      name: 'teamPage',
      title: 'Team Page Content',
      type: 'object',
      group: 'team',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'string' }),
        defineField({ name: 'leadershipLabel', title: 'Leadership Section Title', type: 'string' }),
        defineField({ name: 'leadershipAboutTitle', title: 'Leadership Text Box Title', type: 'string' }),
        defineField({ name: 'leadershipDescription', title: 'Leadership Section Description', type: 'text' }),
        defineField({ name: 'coreHouseLabel', title: 'Core House Section Title', type: 'string' }),
        defineField({ name: 'cultureTitle', title: 'Culture Section Title', type: 'string' }),
        defineField({
          name: 'cultureItems',
          title: 'Culture Items',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'title', title: 'Title', type: 'string' }),
                defineField({ name: 'description', title: 'Description', type: 'text' }),
              ],
            },
          ],
        }),
        defineField({ name: 'joinTitle', title: 'Join CTA Title', type: 'string' }),
        defineField({ name: 'joinSubtext', title: 'Join CTA Subtext', type: 'string' }),
        defineField({ name: 'joinButton', title: 'Join Button Text', type: 'string' }),
      ],
    }),

    // ── METHOD PAGE ──
    defineField({
      name: 'methodPage',
      title: 'Method Page Content',
      type: 'object',
      group: 'method',
      fields: [
        defineField({ name: 'pageLabel', title: 'Page Label', type: 'string' }),
        defineField({ name: 'heroTitle', title: 'Hero Title', type: 'text' }),
        defineField({ name: 'traditionalTitle', title: 'Comparison: left heading', description: 'Today: The Traditional Model', type: 'string' }),
        defineField({ name: 'pbhMethodTitle', title: 'Comparison: right heading', description: 'Today: The PBH Method', type: 'string' }),
        defineField({
          name: 'traditionalModel',
          title: 'Traditional Model Bullet Points',
          type: 'array',
          of: [{ type: 'string' }],
        }),
        defineField({
          name: 'pbhMethod',
          title: 'PBH Method Bullet Points',
          type: 'array',
          of: [{ type: 'string' }],
        }),
        defineField({ name: 'appliedSciArtTitle', title: 'Applied SciArt Title', type: 'string' }),
        defineField({ name: 'appliedSciArtText', title: 'Applied SciArt Text', type: 'text' }),
        defineField({
          name: 'timelinePhases',
          title: 'Timeline Phases',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                defineField({ name: 'phase', title: 'Phase', type: 'string' }),
                defineField({ name: 'focus', title: 'Focus', type: 'string' }),
              ],
            },
          ],
        }),
        defineField({ name: 'finalCTA', title: 'Final CTA Text', type: 'string' }),
        defineField({ name: 'ctaButton', hidden: true, /* not shown; button uses buttonsText.blueprint */ title: 'CTA Button Text', type: 'string' }),
      ],
    }),

    // ── SERVICES PAGE ──
    defineField({ name: 'servicesHeader', title: 'Services Header', type: 'text', group: 'services' }),
    defineField({ name: 'servicesSubtext', title: 'Services Subtext', type: 'text', group: 'services' }),
    defineField({ name: 'servicesExploreButton', title: 'Services Explore Button', type: 'string', group: 'services' }),
    defineField({
      name: 'serviceFaqs',
      title: 'Service FAQs',
      type: 'array',
      group: 'services',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'question', title: 'Question', type: 'string' }),
            defineField({ name: 'answer', title: 'Answer', type: 'text' }),
          ],
        },
      ],
    }),

    // ── JOURNAL PAGE ──
    defineField({
      name: 'journalPage',
      title: 'Journal Page Content',
      type: 'object',
      group: 'journal',
      description: 'Manage the layout and copy of the Journal page exactly as it appears on the website.',
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'header', title: 'Page Header', type: 'string' }),
        defineField({ name: 'subtext', title: 'Page Subtext', type: 'text' }),
        defineField({ 
          name: 'featuredArticles', 
          title: 'Featured Articles', 
          type: 'array', 
          description: 'Select the articles you want to feature at the top of the Journal page. If left blank, the most recent article is featured.',
          of: [{ type: 'reference', to: [{ type: 'journalArticle' }] }] 
        }),
        defineField({
          name: 'tabs',
          title: 'Filter Tabs',
          type: 'array',
          description: 'Categories/tags to filter articles by (e.g., "All Perspectives", "Frameworks").',
          of: [{ type: 'string' }]
        }),
        defineField({ name: 'emptyState', title: 'Empty State Text', type: 'string', description: 'Text shown when no articles match a selected tab.' }),
        
        defineField({
          name: 'newsletter',
          title: 'Newsletter Section',
          type: 'object',
          options: { collapsible: true, collapsed: false },
          fields: [
            defineField({ name: 'title', title: 'Newsletter Title', type: 'string' }),
            defineField({ name: 'subtext', title: 'Newsletter Subtext', type: 'text' }),
            defineField({ name: 'placeholder', title: 'Email Placeholder', type: 'string' }),
            defineField({ name: 'buttonText', title: 'Subscribe Button', type: 'string' }),
          ]
        }),

        defineField({
          name: 'articlePage',
          title: 'Article Detail Page Settings',
          type: 'object',
          options: { collapsible: true, collapsed: false },
          fields: [
            defineField({ name: 'backToLabel', title: 'Back Button Label', type: 'string', description: 'e.g. "Back to Journal"' }),
            defineField({ name: 'byLabel', title: 'Author Prefix Label', type: 'string', description: 'e.g. "By"' }),
            defineField({ name: 'moreFromLabel', title: 'More Articles Header', type: 'string', description: 'e.g. "More from the Journal"' }),
          ]
        })
      ]
    }),


    // ── WORK PAGE ──
    defineField({ name: 'workPageHeader', title: 'Work Page Header', type: 'string', group: 'work' }),
    defineField({ name: 'workPageSubtext', title: 'Work Page Subtext', type: 'text', group: 'work' }),
    defineField({ name: 'allProjectsButton', title: 'All Projects Button', type: 'string', group: 'work' }),
    defineField({ name: 'readFullCaseStudyLabel', title: 'Featured case study: link text', description: 'Today: Read Full Case Study', type: 'string', group: 'work' }),

    // ── FOOTER & CONTACT ──
    defineField({ name: 'footerTagline', title: 'Footer Tagline', type: 'text', group: 'footer' }),
    defineField({ name: 'footerCopyright', title: 'Footer Copyright', type: 'string', group: 'footer' }),
    defineField({ name: 'footerCTA', title: 'Footer CTA', type: 'string', group: 'footer' }),
    defineField({ name: 'contactEmail', hidden: true, /* not used by the website; stored content kept */ title: 'Contact Email', type: 'string', group: 'footer' }),
    defineField({ name: 'contactPhone', title: 'Contact Phone', type: 'string', group: 'footer' }),
    defineField({ name: 'contactAddress', hidden: true, /* not used by the website; stored content kept */ title: 'Contact Address (Legacy)', type: 'string', group: 'footer' }),
    defineField({ name: 'localAddress', title: 'Local Address', type: 'text', group: 'footer' }),
    defineField({ name: 'registeredAddress', title: 'Registered Address', type: 'text', group: 'footer' }),

    // ── GLOBAL UI COPY ──
    defineField({
      name: 'uiCopy',
      title: 'Global UI Copy',
      type: 'array',
      group: 'copy',
      description:
        'Editable source for visible website fallback copy, buttons, labels, placeholders, and helper text. Edit "Website Text"; keep "Original Text" unchanged so the site knows what to replace.',
      of: [
        {
          type: 'object',
          name: 'uiCopyEntry',
          title: 'UI Copy Entry',
          fields: [
            defineField({
              name: 'label',
              title: 'Label',
              type: 'string',
              description: 'Human-friendly label used only inside Sanity.',
            }),
            defineField({
              name: 'source',
              title: 'Original Text',
              type: 'text',
              rows: 2,
              description: 'The exact original website text. Do not edit this unless you are adding a new custom entry.',
            }),
            defineField({
              name: 'value',
              title: 'Website Text',
              type: 'text',
              rows: 3,
              description: 'Edit this field to change the text shown on the website.',
            }),
            defineField({
              name: 'location',
              title: 'Source Location',
              type: 'string',
              readOnly: true,
            }),
            defineField({
              name: 'key',
              title: 'System Key',
              type: 'string',
              readOnly: true,
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'value',
            },
          },
        },
      ],
    }),

    // ── CASE STUDIES UI ──
    defineField({ name: 'csBackToWork', hidden: true, /* not used by the website; stored content kept */ title: 'Back to Work Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csSeeMoreWork', hidden: true, /* not used by the website; stored content kept */ title: 'See More Work Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csAllProjects', title: 'All Projects Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csScrollStory', hidden: true, /* not used by the website; stored content kept */ title: 'Scroll Story Text', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheApproach', hidden: true, /* not used by the website; stored content kept */ title: 'The Approach Text', type: 'string', group: 'caseStudies' }),
    
    // Global Fallbacks for Storytelling Chapters
    defineField({ 
      name: 'defaultStoryChapters', hidden: true, /* not used by the website; stored content kept */ 
      title: 'Default Story Chapters (The Seed, The Soil, etc.)', 
      type: 'array', 
      group: 'caseStudies',
      description: 'These will be used automatically as the story text if a case study does not define its own custom story chapters.',
      initialValue: DEFAULT_STORY_CHAPTERS,
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'chapterLabel', title: 'Chapter Label (e.g. "Phase 1", Optional)', type: 'string' }),
          defineField({ name: 'title', title: 'Title (e.g. "The Seed")', type: 'string' }),
          defineField({ name: 'description', title: 'Description', type: 'text' }),
        ]
      }]
    }),
    
    // Global Fallbacks for Case Study Text
    defineField({ name: 'csCarouselFallbackTitle', hidden: true, /* not used by the website; stored content kept */ title: 'Carousel Fallback Title (e.g. "The Unfolding Story")', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csCarouselFallbackSubtitle', hidden: true, /* not used by the website; stored content kept */ title: 'Carousel Fallback Subtitle (e.g. "Scroll or drag to explore")', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csOurRole', hidden: true, /* not used by the website; stored content kept */ title: '"Our Role" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheProcess', hidden: true, /* not used by the website; stored content kept */ title: '"The Process" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csResults', hidden: true, /* not used by the website; stored content kept */ title: '"Results" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csAboutTheBrand', hidden: true, /* not used by the website; stored content kept */ title: '"About the Brand" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csTheProblem', hidden: true, /* not used by the website; stored content kept */ title: '"The Problem" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csCreativeSolution', hidden: true, /* not used by the website; stored content kept */ title: '"Creative Solution" Label', type: 'string', group: 'caseStudies' }),
    defineField({ name: 'csEcosystemHighlights', hidden: true, /* not used by the website; stored content kept */ title: '"Ecosystem Highlights" Label', type: 'string', group: 'caseStudies' }),

    // ── ASSESSMENT UI ──
    defineField({
      name: 'assessmentPage',
      title: 'Assessment Page Text',
      type: 'object',
      group: 'assessment',
      fields: [
        defineField({ name: 'phase1Label', title: 'Phase 1 Label', type: 'string' }),
        defineField({ name: 'welcomeTitle', title: 'Welcome Title', type: 'string' }),
        defineField({ name: 'welcomeText', title: 'Welcome Text', type: 'text' }),
        defineField({ name: 'companyInputLabel', title: 'Company Input Label', type: 'string' }),
        defineField({ name: 'industryInputLabel', title: 'Industry Input Label', type: 'string' }),
        defineField({ name: 'startBtn', title: 'Start Button', type: 'string' }),
        defineField({ name: 'multiSelectHint', title: 'Multi Select Hint', type: 'string' }),
        defineField({ name: 'singleSelectHint', title: 'Single Select Hint', type: 'string' }),
        defineField({ name: 'continueBtn', title: 'Continue Button', type: 'string' }),
        defineField({ name: 'selectAllBtn', title: 'Select All Button', type: 'string' }),
        defineField({ name: 'diagPhaseLabel', title: 'Diagnosis Phase Label', type: 'string' }),
        defineField({ name: 'diagTitle', title: 'Diagnosis Title', type: 'string' }),
        defineField({ name: 'diagPrefixText', title: 'Diagnosis Prefix Text', type: 'text' }),
        defineField({ name: 'readMoreBtn', title: 'Read More Button', type: 'string' }),
        defineField({ name: 'selectDeliverablesBtn', title: 'Select Deliverables Button', type: 'string' }),
        defineField({ name: 'detailsPhaseLabel', title: 'Details Phase Label', type: 'string' }),
        defineField({ name: 'buildScopeTitle', title: 'Build Scope Title', type: 'string' }),
        defineField({ name: 'buildScopeText', title: 'Build Scope Text', type: 'text' }),
        defineField({ name: 'nextProjectContextBtn', title: 'Next: Project Context Button', type: 'string' }),
        defineField({ name: 'execPhaseLabel', title: 'Execution Phase Label', type: 'string' }),
        defineField({ name: 'projectContextTitle', title: 'Project Context Title', type: 'string' }),
        defineField({ name: 'commencementLabel', title: 'Commencement Date Label', type: 'string' }),
        defineField({ name: 'finalizeBlueprintBtn', title: 'Finalize Blueprint Button', type: 'string' }),
        defineField({ name: 'finalStepLabel', title: 'Final Step Label', type: 'string' }),
        defineField({ name: 'leadTitle', title: 'Lead Title', type: 'string' }),
        defineField({ name: 'leadText', title: 'Lead Text', type: 'text' }),
        defineField({ name: 'generateReportBtn', title: 'Generate Report Button', type: 'string' }),
        defineField({ name: 'processingText', title: 'Processing Text', type: 'string' }),
        defineField({ name: 'scopeSnapshotLabel', title: 'Scope Snapshot Label', type: 'string' }),
      ],
    }),

    // ── FORMS & MODALS ──
    defineField({
      name: 'forms',
      title: 'Forms & Modals',
      type: 'object',
      group: 'forms',
      fields: [
        defineField({ name: 'careersModalTitle', title: 'Careers Modal Title', type: 'string' }),
        defineField({ name: 'careersModalText', title: 'Careers Modal Text', type: 'text' }),
        defineField({ name: 'namePlaceholder', title: 'Name Placeholder', type: 'string' }),
        defineField({ name: 'phonePlaceholder', title: 'Phone Placeholder', type: 'string' }),
        defineField({ name: 'emailPlaceholder', title: 'Email Placeholder', type: 'string' }),
        defineField({ name: 'linkedinPlaceholder', title: 'LinkedIn Placeholder', type: 'string' }),
        defineField({ name: 'summaryPlaceholder', title: 'Summary Placeholder', type: 'text' }),
        defineField({ name: 'sendProfileBtn', title: 'Send Profile Button', type: 'string' }),
        defineField({ name: 'sendingText', title: 'Sending Text', type: 'string' }),
        defineField({ name: 'contactFormTitle', title: 'Contact Form Title', type: 'string' }),
        defineField({ name: 'contactFormTitleItalic', title: 'Contact Form Title (Italic Part)', type: 'string' }),
        defineField({ name: 'contactFormText', title: 'Contact Form Subtitle', type: 'text' }),
        defineField({ name: 'directContactTitle', title: 'Direct Contact Card Title', type: 'string' }),
        defineField({ name: 'directContactText', title: 'Direct Contact Card Text', type: 'text' }),
        defineField({ name: 'directContactSectionTitle', title: 'Direct Contact Section Title', type: 'string' }),
        defineField({ name: 'scopeTitle', title: 'Scope Card Title', type: 'string' }),
        defineField({ name: 'scopeText', title: 'Scope Card Text', type: 'text' }),
        defineField({ name: 'messagePlaceholder', title: 'Message Placeholder', type: 'string' }),
        defineField({ name: 'successMessage', title: 'Success Message', type: 'string' }),
        defineField({ name: 'errorMessage', title: 'Error Message', type: 'string' }),
        defineField({ name: 'submitButtonText', title: 'Submit Button Text', type: 'string' }),
        defineField({ name: 'contactSubmitBtn', title: 'Contact Submit Button (Legacy)', type: 'string' }),
      ],
    }),

    // ── NAVIGATION & MISC ──
    defineField({
      name: 'navigation',
      title: 'Navigation & Misc',
      type: 'object',
      group: 'navigation',
      fields: [
        defineField({ name: 'navHome', title: 'Home Label', type: 'string' }),
        defineField({ name: 'navAbout', title: 'About Label', type: 'string' }),
        defineField({ name: 'navServices', title: 'Services Label', type: 'string' }),
        defineField({ name: 'navWork', title: 'Work Label', type: 'string' }),
        defineField({ name: 'navJournal', title: 'Journal Label', type: 'string' }),
        defineField({ name: 'navContact', title: 'Contact Label', type: 'string' }),
        defineField({ name: 'navCtaDesktop', title: 'Menu button (desktop, top right)', description: 'Today: Build My Brand Blueprint ✨', type: 'string' }),
        defineField({ name: 'navCtaMobile', title: 'Menu button (phones, top right)', description: 'Today: Begin Brand Discovery', type: 'string' }),
        defineField({ name: 'error404Title', title: '"Page not found" page: heading', description: 'Today: Page not found.', type: 'string' }),
        defineField({ name: 'error404Text', title: '"Page not found" page: text', description: 'Today: This page may have moved or is no longer available.', type: 'text' }),
        defineField({ name: 'error404Btn', title: '"Page not found" page: link', description: 'Today: Back to Home', type: 'string' }),
        defineField({ name: 'footerStudioLabel', title: 'Footer Studio Label', type: 'string' }),
        defineField({ name: 'footerServicesLabel', title: 'Footer Services Label', type: 'string' }),
        defineField({ name: 'footerConnectLabel', title: 'Footer Connect Label', type: 'string' }),
        defineField({ name: 'footerPrivacyPolicy', hidden: true, /* moved to footerText.privacy; still used as fallback */ title: 'Footer Privacy Policy Label', type: 'string' }),
        defineField({ name: 'footerTerms', hidden: true, /* no Terms link in the footer */ title: 'Footer Terms Label', type: 'string' }),
      ],
    }),

    // ── OUR PARTNERS LOGOS (home page strip) ──
    defineField({
      name: 'clientLogos',
      title: 'Partner logos',
      description:
        'The logos on the "Our Partners" strip of the home page, in the order they appear. Drag a logo to move it, open it to change it, or add a new one at the bottom. The website trims the empty space around each logo and keeps the gaps equal.',
      type: 'array',
      group: 'clients',
      of: [
        {
          type: 'object',
          name: 'partnerLogo',
          title: 'Partner logo',
          fields: [
            defineField({
              name: 'name',
              title: 'Partner name',
              description: 'If this matches the client name of a case study, clicking the logo opens that case study.',
              type: 'string',
              validation: (Rule) => Rule.required().error('Add the partner name.'),
            }),
            defineField({
              name: 'image',
              title: 'Logo',
              description: 'Use a PNG with a transparent background. Any size works; the website fits it automatically.',
              type: 'image',
              validation: (Rule) => [
                Rule.required().error('Upload the logo.'),
                Rule.custom((value: any) => {
                  const ref: string = value?.asset?._ref || ''
                  if (/-(jpg|jpeg)$/i.test(ref)) {
                    return 'This is a JPG, so it has a solid background and will show as a box. A PNG with a transparent background looks right.'
                  }
                  return true
                }).warning(),
              ],
            }),
            defineField({
              name: 'size',
              title: 'Size on the strip',
              description:
                'For a new logo, start with Medium. Custom lets you type the exact height; the original logos use Custom so they keep their hand-tuned size.',
              type: 'string',
              options: {
                list: [
                  {title: 'Small', value: 'small'},
                  {title: 'Medium', value: 'medium'},
                  {title: 'Large', value: 'large'},
                  {title: 'Custom', value: 'custom'},
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'medium',
            }),
            defineField({
              name: 'heightDesktop',
              title: 'Logo height on a computer (pixels)',
              description: 'Height of the logo itself, not counting empty space around it. Most logos sit between 40 and 120.',
              type: 'number',
              hidden: ({parent}: any) => parent?.size !== 'custom',
              validation: (Rule) => Rule.min(16).max(170).warning('The strip is 190 pixels tall. Keep this between 16 and 170.'),
            }),
            defineField({
              name: 'heightMobile',
              title: 'Logo height on a phone (pixels)',
              description: 'Leave empty to use about three quarters of the computer height.',
              type: 'number',
              hidden: ({parent}: any) => parent?.size !== 'custom',
              validation: (Rule) => Rule.min(12).max(140).warning('The strip is 160 pixels tall on a phone. Keep this between 12 and 140.'),
            }),
            defineField({
              name: 'style',
              title: 'How the logo is drawn',
              description: 'Every logo shows in its real colours when the mouse is over it. This sets how it looks the rest of the time.',
              type: 'string',
              options: {
                list: [
                  {title: 'Dark shape (most logos)', value: 'standard'},
                  {title: 'Greyscale, keeps the shading', value: 'grey'},
                  {title: 'Swapped: dark parts become light', value: 'invert'},
                  {title: 'High contrast: only white stays white', value: 'contrast'},
                ],
                layout: 'radio',
              },
              initialValue: 'standard',
            }),
            defineField({
              name: 'hidden',
              title: 'Hide this logo from the website',
              description: 'Switch on to take the logo off the strip without deleting it.',
              type: 'boolean',
              initialValue: false,
            }),
            // Measured empty space around an original logo. Filled in when the logos were
            // moved into Sanity; the website ignores it once the picture is replaced.
            defineField({
              name: 'trim',
              title: 'Measured empty space',
              type: 'object',
              hidden: true,
              fields: [
                defineField({name: 'assetRef', type: 'string'}),
                defineField({name: 'aspect', type: 'number'}),
                defineField({name: 'left', type: 'number'}),
                defineField({name: 'right', type: 'number'}),
                defineField({name: 'top', type: 'number'}),
                defineField({name: 'bottom', type: 'number'}),
              ],
            }),
            // Older options, kept so nothing saved earlier is lost. Not used by the website.
            defineField({ name: 'invert', title: 'Invert Logo Color', type: 'boolean', hidden: true }),
            defineField({ name: 'centerCrop', title: 'Center Crop', type: 'boolean', hidden: true }),
          ],
          preview: {
            select: {title: 'name', media: 'image', size: 'size', hidden: 'hidden'},
            prepare: ({title, media, size, hidden}: any) => ({
              title: title || 'Partner logo',
              subtitle: hidden ? 'Hidden from the website' : `Size: ${size || 'medium'}`,
              media,
            }),
          },
        },
      ],
    }),
    defineField({
      name: 'hiddenPartnerLogos',
      title: 'Hide logos that are already on the strip',
      description: 'Older way of hiding a logo. Each logo now has its own "Hide this logo" switch.',
      type: 'array',
      group: 'clients',
      hidden: true,
      of: [{type: 'string'}],
      options: {
        list: [
          'Hero Lectro', 'Arise Ventures', 'Firefox', 'Leverage Edu', 'EcoBiotraps', 'NSE', 'Earthy Souls',
          'Navankur', 'Snow Leopard Trust', 'Back To Roots', 'ORF', 'Param Science Centre', 'Veauli Techniks',
          'India Global Forum', 'Sayre Therapeutics', 'Kanti Sweets', 'Bella Vita', 'IIT Delhi',
          'Net Zero India Initiative', 'CEPoRA, IIT Delhi',
        ].map((name) => ({title: name, value: name})),
        layout: 'grid',
      },
    }),

    // ── PRESERVED EXISTING FIELDS ──
    defineField({ name: 'coreValuesHeader', title: 'Core Values Header', type: 'string', group: 'about' }),
    defineField({ name: 'frameworkHeader', title: 'Framework Header', type: 'string', group: 'method' }),
    defineField({ name: 'timelineHeader', title: 'Timeline Header', type: 'string', group: 'method' }),
    defineField({ name: 'ourJourneyHeader', title: 'Our Journey Header', type: 'string', group: 'story' }),
    defineField({ name: 'teamPageHeader', hidden: true, /* not used by the website; stored content kept */ title: 'Team Page Header (legacy)', type: 'string', group: 'team' }),
    defineField({ name: 'teamPageSubtext', hidden: true, /* not used by the website; stored content kept */ title: 'Team Page Subtext (legacy)', type: 'string', group: 'team' }),
    defineField({ name: 'methodPageHeader', hidden: true, /* not used by the website; stored content kept */ title: 'Method Page Header (legacy)', type: 'string', group: 'method' }),
    defineField({ name: 'methodPageSubtext', hidden: true, /* not used by the website; stored content kept */ title: 'Method Page Subtext (legacy)', type: 'string', group: 'method' }),
  ],
})
