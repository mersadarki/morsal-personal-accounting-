import { ACCOUNTS, ACCOUNT_LABELS, ACCOUNT_COLORS } from './constants';
import { storageGet, storageSet } from './storage';

// Accounts the user adds from Settings, on top of the built-in five.
// Stored as [{ name, color }]; the name is both the key saved on each
// transaction/balance and the label shown. They're merged straight into
// ACCOUNTS / ACCOUNT_LABELS / ACCOUNT_COLORS (in place), so every list,
// form and balance card that already loops over those picks them up.
export const CUSTOM_ACCOUNTS_KEY = 'ledger-custom-accounts-v1';
const BUILT_IN = ACCOUNTS.slice();
const PALETTE = ['#2f5d9a', '#7a3e9d', '#b23a48', '#3b7d3b', '#c4572a', '#2a8a8a', '#8a6d1f', '#5a5a5a'];

export function nextAccountColor(list) { return PALETTE[list.length % PALETTE.length]; }

export function applyCustomAccounts(list) {
  ACCOUNTS.splice(0, ACCOUNTS.length, ...BUILT_IN);
  Object.keys(ACCOUNT_LABELS).forEach((k) => { if (!BUILT_IN.includes(k)) delete ACCOUNT_LABELS[k]; });
  Object.keys(ACCOUNT_COLORS).forEach((k) => { if (!BUILT_IN.includes(k)) delete ACCOUNT_COLORS[k]; });
  list.forEach((a) => {
    if (BUILT_IN.includes(a.name)) return;
    ACCOUNTS.push(a.name);
    ACCOUNT_LABELS[a.name] = a.name;
    ACCOUNT_COLORS[a.name] = a.color;
  });
}

export function loadCustomAccounts() {
  try {
    const list = JSON.parse(storageGet(CUSTOM_ACCOUNTS_KEY) || '[]');
    return Array.isArray(list) ? list.filter((a) => a && typeof a.name === 'string' && a.name.trim()) : [];
  } catch { return []; }
}
export function saveCustomAccounts(list) {
  storageSet(CUSTOM_ACCOUNTS_KEY, JSON.stringify(list));
  applyCustomAccounts(list);
}

// Applied at import time so the very first render already has them.
applyCustomAccounts(loadCustomAccounts());
