import type {StructureResolver} from 'sanity/structure'
import {orderableDocumentListDeskItem} from '@sanity/orderable-document-list'
import {SETTINGS_PANE_PREFIX} from './components/SettingsGroupInput'

// The one Site Settings document that already exists in the dataset.
const SITE_SETTINGS_ID = '3860d69b-6bea-439d-aeda-103c44a26af1'

/**
 * The menu mirrors the website's own navigation:
 * Home · Work · Services · About (About Us, Method, Our Story, Team) · Journal ·
 * Contact · Build My Brand Blueprint.
 *
 * Page text lives in the single Site Settings document. Each "page text" entry
 * opens that document on the matching tab (see SettingsGroupInput).
 */
export const structure: StructureResolver = (S, context) => {
  const settings = (group: string, title: string) =>
    S.listItem()
      .id(`${SETTINGS_PANE_PREFIX}${group}`)
      .title(title)
      .child(
        S.document()
          .id(`${SETTINGS_PANE_PREFIX}${group}`)
          .schemaType('siteSettings')
          .documentId(SITE_SETTINGS_ID)
          .title(title),
      )

  const list = (type: string, title: string) =>
    S.listItem()
      .id(`list-${type}`)
      .title(title)
      .schemaType(type)
      .child(S.documentTypeList(type).title(title))

  const folder = (id: string, title: string, items: any[]) =>
    S.listItem().id(id).title(title).child(S.list().id(id).title(title).items(items))

  return S.list()
    .title('Website')
    .items([
      // Same order as the sections on the home page.
      folder('home', 'Home', [
        settings('homeTop', '1. Top boxes (headline & projects)'),
        settings('homeWork', '2. Selected Work cards'),
        list('problemData', '3. Problems section'),
        settings('clients', '4. Our Partners logos'),
        settings('homeStory', '5. Our Story photos'),
        settings('home', 'Other home page text'),
      ]),

      folder('work', 'Work', [
        settings('work', 'Work page text'),
        orderableDocumentListDeskItem({
          type: 'caseStudy',
          title: 'Case studies',
          id: 'orderable-caseStudy',
          S,
          context,
        }),
        settings('caseStudies', 'Case study page labels & buttons'),
      ]),

      folder('services', 'Services', [
        settings('services', 'Services page text & FAQs'),
        list('routeInfo', 'The three services'),
      ]),

      folder('about', 'About', [
        folder('about-us', 'About Us', [
          settings('about', 'About Us page text'),
          list('coreValue', 'Core values'),
        ]),
        folder('method', 'Method', [
          settings('method', 'Method page text'),
          list('frameworkStep', 'Framework steps'),
        ]),
        folder('story', 'Our Story', [settings('story', 'Our Story page text & timeline')]),
        folder('team', 'Team', [
          settings('team', 'Team page text'),
          orderableDocumentListDeskItem({
            type: 'teamMember',
            title: 'Team members',
            id: 'orderable-teamMember',
            S,
            context,
          }),
        ]),
      ]),

      folder('journal', 'Journal', [
        settings('journal', 'Journal page text'),
        list('journalArticle', 'Articles'),
      ]),

      folder('contact', 'Contact', [
        list('faq', 'FAQs'),
        settings('footer', 'Footer & contact details'),
      ]),

      folder('blueprint', 'Build My Brand Blueprint', [
        list('brandScopeBuilder', 'Blueprint tool text'),
        settings('assessment', 'Assessment & Blueprint labels'),
        list('quizQuestion', 'Quiz questions'),
        list('deliverable', 'Deliverables'),
      ]),

      S.divider(),

      folder('whole-site', 'Whole site', [
        settings('navigation', 'Menu, logo & "Page not found"'),
        settings('buttons', 'Buttons used on many pages'),
        settings('footer', 'Footer, contact details & Contact page'),
        settings('forms', 'Forms & pop-ups'),
        settings('cookies', 'Cookie banner'),
        settings('legal', 'Privacy, Cookie & Terms pages'),
        settings('copy', 'Advanced: find & replace any text'),
      ]),

    ])
}
