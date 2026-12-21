import { defineField, defineType } from 'sanity'

// One document per service (Brand Boulevard, SciArt Saga, Storytelling Corner).
// Leave a text empty to keep what the website shows today.
export default defineType({
  name: 'routeInfo',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Service name',
      type: 'string',
    }),
    defineField({
      name: 'desc',
      title: 'Short description',
      description: 'One line, shown on the service cards and in the menu.',
      type: 'string',
    }),
    defineField({
      name: 'bestFor',
      title: '"Best for" text',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'expandedDesc',
      title: 'Long description',
      description: 'The full text on the service page. Leave a blank line between paragraphs. Leave empty to keep the current text.',
      type: 'text',
      rows: 12,
    }),
    defineField({
      name: 'lineItems',
      title: 'Line items',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'id', type: 'string', title: 'ID' },
            { name: 'name', type: 'string', title: 'Name' }
          ],
          preview: { select: { title: 'name', subtitle: 'id' } },
        }
      ],
    }),
    defineField({
      name: 'iconName',
      title: 'Icon',
      type: 'string',
      options: { list: ['Fingerprint', 'Lightbulb', 'Rocket'] },
    }),
    defineField({
      name: 'id',
      title: 'Code (do not change)',
      description: 'Used by the website to recognise this service: BB, SAS or STC.',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'type',
      title: 'Colour type (do not change)',
      type: 'string',
      readOnly: true,
    })
  ],
  preview: { select: { title: 'title', subtitle: 'desc' } },
})
