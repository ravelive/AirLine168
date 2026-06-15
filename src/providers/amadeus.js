const DEFAULT_AMADEUS_BASE_URL = 'https://test.api.amadeus.com';

export const amadeusCapabilities = {
  provider: 'amadeus',
  supportsOneWay: true,
  supportsRoundTrip: true,
  supportsMultiCity: false,
  supportsFlexibleDates: false,
  supportsCabinFilter: true,
  supportsPassengerTypes: true,
  supportsBaggageDetails: true,
  supportsBooking: false,
  requiresRepriceBeforeBooking: true
};

export class AmadeusProvider {
  constructor({ clientId, clientSecret, baseUrl = DEFAULT_AMADEUS_BASE_URL, fetchImpl = fetch } = {}) {
    this.clientId = clientId;
    this.clientSecret = clientSecret;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.fetchImpl = fetchImpl;
    this.token = null;
    this.tokenExpiresAt = 0;
    this.capabilities = amadeusCapabilities;
  }

  async search(input) {
    const token = await this.getAccessToken();
    const params = new URLSearchParams({
      originLocationCode: input.origin,
      destinationLocationCode: input.destination,
      departureDate: input.departureDate,
      adults: String(input.adults),
      currencyCode: input.currency,
      max: String(input.maxResults)
    });

    if (input.returnDate) params.set('returnDate', input.returnDate);
    if (input.children > 0) params.set('children', String(input.children));
    if (input.cabin) params.set('travelClass', input.cabin.toUpperCase());

    const response = await this.fetchImpl(`${this.baseUrl}/v2/shopping/flight-offers?${params}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Amadeus flight search failed with HTTP ${response.status}: ${await response.text()}`);
    }

    const payload = await response.json();
    return (payload.data ?? []).map((offer) => normalizeAmadeusOffer(offer));
  }

  async getAccessToken() {
    if (this.token && Date.now() < this.tokenExpiresAt) {
      return this.token;
    }

    if (!this.clientId || !this.clientSecret) {
      throw new Error('AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET are required for live Amadeus searches.');
    }

    const response = await this.fetchImpl(`${this.baseUrl}/v1/security/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.clientId,
        client_secret: this.clientSecret
      })
    });

    if (!response.ok) {
      throw new Error(`Amadeus authentication failed with HTTP ${response.status}: ${await response.text()}`);
    }

    const payload = await response.json();
    this.token = payload.access_token;
    this.tokenExpiresAt = Date.now() + Math.max(0, Number(payload.expires_in ?? 0) - 60) * 1000;
    return this.token;
  }
}

export function normalizeAmadeusOffer(offer) {
  const firstItinerary = offer.itineraries?.[0];
  const firstSegment = firstItinerary?.segments?.[0];
  const lastSegment = firstItinerary?.segments?.at(-1);
  const travelerPricing = offer.travelerPricings?.[0];
  const firstFare = travelerPricing?.fareDetailsBySegment?.[0];

  return {
    provider: 'amadeus',
    providerOfferId: offer.id,
    origin: firstSegment?.departure?.iataCode ?? null,
    destination: lastSegment?.arrival?.iataCode ?? null,
    departureAt: firstSegment?.departure?.at ?? null,
    arrivalAt: lastSegment?.arrival?.at ?? null,
    marketingAirlines: uniqueValues(firstItinerary?.segments?.map((segment) => segment.carrierCode)),
    operatingAirlines: uniqueValues(firstItinerary?.segments?.map((segment) => segment.operating?.carrierCode ?? segment.carrierCode)),
    stops: Math.max(0, (firstItinerary?.segments?.length ?? 1) - 1),
    durationMinutes: parseIsoDurationMinutes(firstItinerary?.duration),
    cabin: firstFare?.cabin?.toLowerCase() ?? null,
    price: {
      amount: offer.price?.grandTotal ?? offer.price?.total ?? null,
      currency: offer.price?.currency ?? null
    },
    baggage: {
      checkedIncluded: firstFare?.includedCheckedBags ?? null,
      carryOnIncluded: null
    },
    refundable: null,
    changeable: null,
    deepLink: null,
    lastPricedAt: new Date().toISOString()
  };
}

function uniqueValues(values = []) {
  return [...new Set(values.filter(Boolean))];
}

function parseIsoDurationMinutes(duration) {
  if (!duration) return null;
  const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  if (!match) return null;
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
}
