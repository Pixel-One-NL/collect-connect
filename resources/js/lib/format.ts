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
