import type { Locale } from '~/i18n';

const styles = {
  ar: new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' }),
  en: new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }),
};
/** A date as people write it, with Western digits in both languages. */
export const onDate = (date: Date, locale: Locale) => styles[locale].format(date);
