import { ACCOUNT_LABELS, INCOME_CAT_LABELS } from './constants';
import { toEnglishDigits, monthInfo, parseMoneyShorthand } from './format';

// Lowercase, Persian/Arabic digits -> English, ی/ک Arabic forms -> Persian,
// آ -> ا, and spaces/half-spaces (ZWNJ) dropped — so «آلو مارکت» finds
// «الومارکت» and «۱۵ مهر» finds "15 مهر".
function norm(s) {
  return toEnglishDigits(String(s || ''))
    .toLowerCase()
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/آ/g, 'ا')
    .replace(/[\s‌]/g, '');
}

// Searches every transaction by title (or income category), amount and
// date. The whole query matches if it's found in any one field; otherwise
// every space-separated word has to match somewhere, so «خرید مهر» finds
// the خرید rows of مهر. Numbers match an amount (exactly, as X/Y
// shorthand too, or as the start of it, so you can type it gradually), a
// day of the month or a year.
export function searchTx(tx, query) {
  const q = norm(query);
  if (!q) return [];
  const words = String(query).trim().split(/\s+/).map(norm).filter(Boolean);
  const qAmount = parseMoneyShorthand(query);

  return tx.filter((r) => {
    const info = monthInfo(r.m);
    const title = norm(r.t === 'e' ? r.ti : INCOME_CAT_LABELS[r.cat]);
    const acc = norm(ACCOUNT_LABELS[r.acc] || r.acc);
    const amount = String(r.a);
    const mm = info.idx > -1 ? info.idx + 1 : 0;
    // "15مهر1405" plus numeric forms "1405/7/15" and "1405/07/15".
    const dates = [norm(`${r.dt || ''} ${r.m}`)];
    if (info.year && mm && r.dt) {
      dates.push(`${info.year}/${mm}/${r.dt}`, `${info.year}/${String(mm).padStart(2, '0')}/${String(r.dt).padStart(2, '0')}`);
    }

    // A query starting with a digit must start at the day, so «5 مهر» doesn't match 15 مهر.
    const dateHit = /^\d/.test(q) ? dates.some((d) => `|${d}`.includes(`|${q}`)) : dates[0].includes(q);
    if (title.includes(q) || dateHit) return true;
    if (!isNaN(qAmount) && (r.a === qAmount || amount.startsWith(q))) return true;
    if (words.length < 2) return false;

    return words.every((w) => {
      if (/^\d+$/.test(w)) {
        return amount.startsWith(w) || String(r.dt) === w || info.year === w;
      }
      return title.includes(w) || acc.includes(w) || dates[0].includes(w);
    });
  });
}
