import { normalizeSearchInput } from './schema.js';

export async function searchFlights(input, providers) {
  const normalizedInput = normalizeSearchInput(input);
  const settled = await Promise.allSettled(providers.map(async (provider) => ({
    provider: provider.capabilities.provider,
    offers: await provider.search(normalizedInput)
  })));

  const offers = [];
  const errors = [];

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      offers.push(...result.value.offers);
    } else {
      errors.push(result.reason.message);
    }
  }

  return {
    input: normalizedInput,
    offers: rankOffers(offers),
    errors
  };
}

export function rankOffers(offers) {
  return [...offers].sort((left, right) => {
    const leftPrice = Number(left.price?.amount ?? Number.POSITIVE_INFINITY);
    const rightPrice = Number(right.price?.amount ?? Number.POSITIVE_INFINITY);
    if (leftPrice !== rightPrice) return leftPrice - rightPrice;
    return (left.durationMinutes ?? Number.POSITIVE_INFINITY) - (right.durationMinutes ?? Number.POSITIVE_INFINITY);
  });
}
