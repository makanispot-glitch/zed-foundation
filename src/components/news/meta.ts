import { useUi, type Locale } from '~/i18n';

/** The word for a category in this language. */
export const kindOf = (category: string, locale: Locale) => (useUi(locale).categories as Record<string, string>)[category] ?? category;
/** For <time datetime>. */
export const day = (d: Date) => d.toISOString().slice(0, 10);
