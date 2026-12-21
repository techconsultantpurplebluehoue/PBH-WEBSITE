import { defineField } from 'sanity'
// Built from the website's own list of editable texts, so every text the website
// can show has a field here, with today's wording shown under it.
// @ts-ignore: plain JS data file shared with the website
import { SITE_TEXT } from '../../src/lib/siteTextRegistry.js'

type Entry = [string, string, string?]
type Section = { title: string; group: string; description?: string; fields: Record<string, Entry> }

const preview = (text: string) => {
  const oneLine = text.replace(/\s+/g, ' ').trim()
  return oneLine.length > 160 ? `${oneLine.slice(0, 157)}…` : oneLine
}

export const siteTextFields = Object.entries(SITE_TEXT as Record<string, Section>).map(([name, section]) =>
  defineField({
    name,
    title: section.title,
    description: section.description || 'Leave a field empty to keep the text the website shows today.',
    type: 'object',
    group: section.group,
    options: { collapsible: true, collapsed: false },
    fields: Object.entries(section.fields).map(([key, [title, current, kind]]) =>
      defineField({
        name: key,
        title,
        type: kind === 'text' ? 'text' : 'string',
        ...(kind === 'text' ? { rows: Math.min(12, Math.max(3, current.split('\n').length)) } : {}),
        description: current ? (kind === 'text' && current.includes('\n') ? 'Leave empty to keep today\'s list (see placeholder).' : `Today: ${preview(current)}`) : undefined,
        ...(kind === 'text' && current.includes('\n') ? { placeholder: current } : {}),
      }),
    ),
  }),
)
