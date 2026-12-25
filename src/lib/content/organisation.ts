import type { Locale } from '~/i18n';
import { site } from './settings';

/** Structured data for search engines. Confirmed facts only. */
export const organisation = (locale: Locale, home: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'NGO',
  '@id': `${new URL('/', home).href}#organisation`,
  name: site.name[locale],
  alternateName: [site.shortName.ar, site.shortName.en],
  url: home.href,
  identifier: `${site.registration.number}/${site.registration.year}`,
  foundingDate: site.registration.year,
  email: site.email,
  telephone: site.phone.replace(/\s/g, ''),
  address: { '@type': 'PostalAddress', streetAddress: site.address[locale], addressCountry: 'EG' },
  location: {
    '@type': 'Place',
    geo: { '@type': 'GeoCoordinates', latitude: site.map.lat, longitude: site.map.lng },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: site.hours.days,
      opens: site.hours.opens,
      closes: site.hours.closes,
    },
  },
  sameAs: Object.values(site.social),
});
