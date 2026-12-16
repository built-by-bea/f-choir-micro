import localFont from 'next/font/local';

/**
 * The page's only typeface. Inclusive Sans is the one font the old layout actually rendered — the other four were
 * declared, shipped, and then overwritten by it in the cascade, so nothing is lost by dropping them.
 */
export const inclusiveSans = localFont({
  src: '../public/fonts/InclusiveSans-VariableFont_wght.ttf',
  display: 'swap',
  variable: '--font-inclusive-sans',
});
