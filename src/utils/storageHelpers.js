/* ─────────────────────────────────────────────
   localStorage helper utilities
   Centralised read/write with safe JSON parsing
   and corrupted-data fallbacks.
   ───────────────────────────────────────────── */

const TRANSACTIONS_KEY = 'fintrack_transactions';
const ROLE_KEY = 'fintrack_role';
const THEME_KEY = 'fintrack_theme';

/* ── Transactions ── */

/**
 * Retrieve transactions from localStorage.
 * Returns the parsed array or `null` if nothing is stored /
 * the stored value is corrupted.
 */
export function getTransactionsFromStorage() {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_KEY);
    if (raw === null) return null;           // nothing saved yet

    const parsed = JSON.parse(raw);

    // Sanity check — must be a non-empty array of objects
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    // Corrupted JSON → wipe the bad data and fall back
    console.warn('[FinTrack] Corrupted transaction data in localStorage — resetting.');
    localStorage.removeItem(TRANSACTIONS_KEY);
    return null;
  }
}

/**
 * Persist the full transactions array to localStorage.
 */
export function saveTransactionsToStorage(transactions) {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (err) {
    console.error('[FinTrack] Failed to save transactions:', err);
  }
}

/* ── Role ── */

/**
 * Retrieve the persisted role string.
 * Returns `null` when nothing valid is stored.
 */
export function getRoleFromStorage() {
  try {
    const raw = localStorage.getItem(ROLE_KEY);
    if (raw === null) return null;

    // Only accept known role values
    const role = JSON.parse(raw);
    if (role === 'admin' || role === 'viewer') return role;
    return null;
  } catch {
    console.warn('[FinTrack] Corrupted role data in localStorage — resetting.');
    localStorage.removeItem(ROLE_KEY);
    return null;
  }
}

/**
 * Persist the selected role to localStorage.
 */
export function saveRoleToStorage(role) {
  try {
    localStorage.setItem(ROLE_KEY, JSON.stringify(role));
  } catch (err) {
    console.error('[FinTrack] Failed to save role:', err);
  }
}

/* ── Theme ── */

/**
 * Retrieve the persisted theme.
 * Returns 'dark' or 'light', or null if nothing stored.
 */
export function getThemeFromStorage() {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === null) return null;
    const theme = JSON.parse(raw);
    if (theme === 'dark' || theme === 'light') return theme;
    return null;
  } catch {
    console.warn('[FinTrack] Corrupted theme data in localStorage — resetting.');
    localStorage.removeItem(THEME_KEY);
    return null;
  }
}

/**
 * Persist the selected theme to localStorage.
 */
export function saveThemeToStorage(theme) {
  try {
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
  } catch (err) {
    console.error('[FinTrack] Failed to save theme:', err);
  }
}

/* ── Categories ── */

const CATEGORIES_KEY = 'fintrack_categories';

/**
 * Retrieve saved categories or return null to trigger dynamic seed calculation.
 */
export function getCategoriesFromStorage() {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    console.warn('[FinTrack] Corrupted categories data in localStorage — resetting.');
    localStorage.removeItem(CATEGORIES_KEY);
    return null;
  }
}

/**
 * Persist the categories array linearly to localStorage.
 */
export function saveCategoriesToStorage(categories) {
  try {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (err) {
    console.error('[FinTrack] Failed to save categories:', err);
  }
}
