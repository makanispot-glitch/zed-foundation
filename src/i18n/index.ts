import { ui, type Ui } from './ui';

export const locales = ['ar', 'en'] as const;
export type Locale = (typeof locales)[number];
export const dir = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');
export const other = (l: Locale): Locale => (l === 'ar' ? 'en' : 'ar');
export const useUi = (l: Locale): Ui => ui[l];

/** The folder the site stands in: empty on a domain of its own, `/repository` on GitHub Pages. */
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** The address of a file in public/. */
export const asset = (file: string) => `${base}${file}`;

/** `path('en', '/about/')` gives `/en/about/`. */
export const path = (l: Locale, to: Route | `${Route}${string}` = '/') => `${base}/${l}${to}`;
/** The same page in another language: slugs are shared, so only the first part changes. */
export const swap = (pathname: string, to: Locale) => pathname.slice(base.length).replace(/^\/(ar|en)(?=\/|$)/, `${base}/${to}`);
/** For getStaticPaths on every page. */
export const localePaths = () => locales.map((locale) => ({ params: { locale }, props: { locale } }));

export type Route =
  | '/'
  | '/about/'
  | '/what-we-do/'
  | '/get-support/'
  | '/programs/'
  | '/publications/'
  | '/back-a-project/'
  | '/news/'
  | '/get-involved/'
  | '/transparency/'
  | '/contact/'
  | '/privacy/';
