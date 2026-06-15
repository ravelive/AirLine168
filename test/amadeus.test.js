import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeAmadeusOffer } from '../src/providers/amadeus.js';
import { rankOffers } from '../src/search.js';
import { normalizeSearchInput } from '../src/schema.js';

test('normalizes search input for Taiwan-first flight searches', () => {
  assert.deepEqual(normalizeSearchInput({
    origin: 'tpe',
    destination: 'nrt',
    departureDate: '2026-08-01'
  }), {
    origin: 'TPE',
    destination: 'NRT',
    departureDate: '2026-08-01',
    returnDate: null,
    adults: 1,
    children: 0,
    cabin: 'ECONOMY',
    currency: 'TWD',
    maxResults: 20
  });
});

test('normalizes an Amadeus flight offer into the shared offer schema', () => {
  const offer = normalizeAmadeusOffer({
    id: '1',
    itineraries: [{
      duration: 'PT3H20M',
      segments: [{
        carrierCode: 'BR',
        departure: { iataCode: 'TPE', at: '2026-08-01T08:00:00' },
        arrival: { iataCode: 'NRT', at: '2026-08-01T12:20:00' }
      }]
    }],
    price: { grandTotal: '12800.00', currency: 'TWD' },
    travelerPricings: [{
      fareDetailsBySegment: [{
        cabin: 'ECONOMY',
        includedCheckedBags: { quantity: 1 }
      }]
    }]
  });

  assert.equal(offer.provider, 'amadeus');
  assert.equal(offer.origin, 'TPE');
  assert.equal(offer.destination, 'NRT');
  assert.deepEqual(offer.marketingAirlines, ['BR']);
  assert.equal(offer.durationMinutes, 200);
  assert.equal(offer.price.amount, '12800.00');
});

test('ranks offers by price and then duration', () => {
  const offers = rankOffers([
    { price: { amount: '9000' }, durationMinutes: 300 },
    { price: { amount: '8000' }, durationMinutes: 400 },
    { price: { amount: '8000' }, durationMinutes: 200 }
  ]);

  assert.deepEqual(offers.map((offer) => offer.durationMinutes), [200, 400, 300]);
});
