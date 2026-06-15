export const DEFAULT_CURRENCY = 'TWD';

export function normalizeAirportCode(code) {
  if (!code || typeof code !== 'string') {
    throw new Error('Airport code must be a non-empty string.');
  }

  const normalized = code.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new Error(`Airport code must be a 3-letter IATA code: ${code}`);
  }

  return normalized;
}

export function normalizeDate(date) {
  if (!date || typeof date !== 'string') {
    throw new Error('Date must be a YYYY-MM-DD string.');
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Date must use YYYY-MM-DD format: ${date}`);
  }

  return date;
}

export function normalizeSearchInput(input) {
  const adults = Number(input.adults ?? 1);
  if (!Number.isInteger(adults) || adults < 1) {
    throw new Error('Adults must be a positive integer.');
  }

  const children = Number(input.children ?? 0);
  if (!Number.isInteger(children) || children < 0) {
    throw new Error('Children must be a non-negative integer.');
  }

  return {
    origin: normalizeAirportCode(input.origin),
    destination: normalizeAirportCode(input.destination),
    departureDate: normalizeDate(input.departureDate),
    returnDate: input.returnDate ? normalizeDate(input.returnDate) : null,
    adults,
    children,
    cabin: input.cabin ?? 'ECONOMY',
    currency: (input.currency ?? DEFAULT_CURRENCY).toUpperCase(),
    maxResults: Number(input.maxResults ?? 20)
  };
}
