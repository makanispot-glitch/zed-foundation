/** Contact details, social links and form links. The one source is src/content/settings/site.json. */
import { z } from 'astro/zod';
import data from '~/content/settings/site.json';

const both = z.object({ ar: z.string(), en: z.string() });

export const site = z
  .object({
    name: both,
    shortName: both,
    registration: z.object({ number: z.string(), year: z.string() }),
    email: z.email(),
    phone: z.string(),
    whatsapp: z.url(),
    address: both,
    map: z.object({ lat: z.number(), lng: z.number() }),
    hours: z.object({ opens: z.string(), closes: z.string(), days: z.array(z.string()) }),
    social: z.object({ facebook: z.url(), linkedin: z.url() }),
    /** Hosted by Google. Always tell the visitor before sending them there. */
    forms: z.object({ volunteer: z.url(), contact: z.url(), support: z.url() }),
  })
  .parse(data);

export const phoneHref = `tel:${site.phone.replace(/\s/g, '')}`;
export const mapHref = `https://www.google.com/maps/search/?api=1&query=${site.map.lat},${site.map.lng}`;

/** A mail link with the subject filled in. */
export const mailto = (subject?: string) =>
  `mailto:${site.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
