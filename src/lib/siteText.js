// Reads website text from Sanity (Site Settings → the text sections listed in
// siteTextRegistry.js). An empty field in Sanity falls back to the built-in text,
// so the website never shows a blank.
import { createContext, useContext } from 'react';
import { SITE_TEXT } from './siteTextRegistry.js';

let current = {};
export const SiteTextContext = createContext(null);

/** Called by App with the loaded Site Settings document. */
export const setSiteTextSource = (settings) => { current = settings || {}; };

const pick = (settings, section, key) => {
  const value = settings?.[section]?.[key];
  if (typeof value === 'string' && value.trim()) return value;
  const fallback = SITE_TEXT[section]?.fields?.[key]?.[1];
  if (fallback === undefined && import.meta.env?.DEV) console.warn(`[siteText] unknown key ${section}.${key}`);
  return fallback ?? '';
};

/** Text for a section/key, e.g. t('menuText', 'servicesTitle'). */
export const t = (section, key) => pick(current, section, key);

/** Same as t(), but re-renders the component when Sanity content arrives. */
export const useSiteText = () => {
  const settings = useContext(SiteTextContext);
  return (section, key) => pick(settings || current, section, key);
};

/** A multi-line Sanity field as a list of non-empty lines. */
export const lines = (text) => String(text || '').split('\n').map((line) => line.trim()).filter(Boolean);
