const euro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
const number = new Intl.NumberFormat('nl-NL');

/** Formats cents as a euro amount, e.g. 1234 → "€ 12,34". */
export function formatCents(cents: number): string {
    return euro.format(cents / 100);
}

/** Formats a euro amount, e.g. 12.34 → "€ 12,34". */
export function formatEuros(euros: number): string {
    return euro.format(euros);
}

/** Formats a number with Dutch grouping, e.g. 13613 → "13.613". */
export function formatNumber(value: number): string {
    return number.format(value);
}

const date = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
const regions = new Intl.DisplayNames(['nl'], { type: 'region' });

/** Formats an ISO date as "29 november 2026". */
export function formatDate(value: string | null | undefined): string {
    return value ? date.format(new Date(value)) : '';
}

/** Dutch country name for an ISO code, e.g. "BE" → "België". */
export function countryName(code: string | null | undefined): string {
    return code ? (regions.of(code) ?? code) : '';
}
