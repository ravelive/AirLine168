# AirLine168

AirLine168 is an open-source flight price aggregation project focused first on Taiwan travelers. The goal is to provide a single, legal, API-based search layer for comparing flights across airlines and travel-content providers before expanding into booking, alerts, and community-maintained integrations.

## Project goals

- Search near-term and future flight offers from compliant, documented APIs.
- Normalize results into one public schema so users can compare price, airline, duration, stops, cabin, baggage, refund/change rules, and booking source.
- Prioritize Taiwan-origin use cases such as TPE, TSA, RMQ, KHH, HUN, and TNN.
- Keep provider credentials server-side and never expose API keys in browser code.
- Make the repository useful for individuals first, then suitable for public contributors.

## Non-goals

- Reverse-engineering private airline endpoints.
- Scraping airline websites without permission.
- Bypassing bot protections, captchas, rate limits, or commercial terms.
- Presenting cached prices as bookable live inventory without re-pricing.

## Initial provider strategy

The first milestone should integrate one shopping-capable provider and one optional flight-data provider:

1. **Amadeus Flight Offers Search** for broad flight shopping coverage.
2. **Duffel Flights API** as the second shopping/booking-capable provider.
3. **Kiwi/Tequila or affiliate APIs** only after account eligibility and terms are confirmed.
4. **Aviationstack** for operational flight status and route reference data, not primary fare shopping.

See [`docs/API_PROVIDER_MATRIX.md`](docs/API_PROVIDER_MATRIX.md) for the current provider matrix.

> **Current hosting status:** this repository contains source code only. It is not deployed to GitHub Pages or any public URL yet. Run it locally with `npm start`, or see [`docs/RUNBOOK.md`](docs/RUNBOOK.md) for where the code lives, why `localhost` may not open from a remote container, and how to deploy it.


## Quick start

AirLine168 currently ships a Node.js web UI and command-line MVP that can call the Amadeus test API when credentials are provided.

```bash
cp .env.example .env
# Fill AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET in .env. The app loads .env automatically on start.
npm start
```

Open http://localhost:3000 to use the mobile-friendly search interface. You can also run the CLI directly:

```bash
npm run search -- --origin TPE --destination NRT --departureDate 2026-08-01 --adults 1 --currency TWD
```

The web UI and CLI print normalized search input, ranked normalized offers, and provider errors. Provider errors are returned in the response so one failing provider does not hide successful results from another provider.

## Current implementation

- `src/schema.js` validates and normalizes search input such as IATA airport codes, dates, passenger counts, cabin, currency, and result limits.
- `src/providers/amadeus.js` authenticates with Amadeus OAuth, calls Flight Offers Search, and maps Amadeus payloads into the shared offer schema.
- `src/search.js` fans out requests to configured providers, collects partial failures, and ranks offers by price and then duration.
- `src/server.js` serves the mobile-friendly HTML interface and exposes `/api/search`.
- `public/` contains the responsive browser UI for Taiwan-first route testing.
- `src/cli.js` provides a local command-line entry point for personal Taiwan-first route testing.

## MVP roadmap

### Phase 0: Public planning repo

- Document provider choices, compliance boundaries, and Taiwan-first use cases.
- Define normalized flight-offer schema.
- Define environment variables and provider-adapter interface.

### Phase 1: Local search tool

- Build a backend `/search` endpoint.
- Implement Amadeus adapter.
- Normalize offers into the shared schema.
- Add CLI or minimal web UI for personal testing.

### Phase 2: Multi-provider comparison

- Add Duffel adapter.
- Deduplicate similar itineraries across providers.
- Add ranking by total price, duration, number of stops, baggage inclusion, and provider freshness.

### Phase 3: Taiwan-first user experience

- Add airport autocomplete with Taiwan defaults.
- Add popular routes such as TPE-NRT, TPE-KIX, TPE-ICN, TPE-BKK, TPE-SIN, TPE-LAX, and TPE-SFO.
- Add flexible-date search when supported by providers.
- Add price-watch subscriptions.

### Phase 4: Public deployment

- Add provider rate-limit protection and caching.
- Add observability for provider errors and stale data.
- Add contributor guide and test fixtures that do not require real API credentials.

## Proposed normalized offer fields

```json
{
  "provider": "amadeus",
  "providerOfferId": "opaque-provider-id",
  "origin": "TPE",
  "destination": "NRT",
  "departureAt": "2026-08-01T08:00:00+08:00",
  "arrivalAt": "2026-08-01T12:20:00+09:00",
  "marketingAirlines": ["BR"],
  "operatingAirlines": ["BR"],
  "stops": 0,
  "durationMinutes": 200,
  "cabin": "economy",
  "price": {
    "amount": "12800.00",
    "currency": "TWD"
  },
  "baggage": {
    "checkedIncluded": null,
    "carryOnIncluded": null
  },
  "refundable": null,
  "changeable": null,
  "deepLink": null,
  "lastPricedAt": "2026-06-15T00:00:00Z"
}
```

## Compliance rules for contributors

- Use only documented APIs, affiliate feeds, or datasets with explicit permission.
- Respect provider rate limits, caching rules, attribution rules, and commercial terms.
- Store secrets in environment variables or deployment secret managers.
- Re-price before purchase or before showing a result as currently bookable.
- Include provider-specific limitations in adapter documentation.

## Useful official references

- Amadeus Flight Offers Search: https://developers.amadeus.com/self-service/category/flights/api-doc/flight-offers-search
- Duffel API reference: https://duffel.com/docs/api/overview/welcome
- Duffel getting started with flights: https://duffel.com/docs/guides/getting-started-with-flights
- Kiwi Tequila overview: https://kiwicom.github.io/margarita/docs/tequila-api
- Aviationstack documentation: https://docs.apilayer.com/aviationstack/docs/api-documentation
