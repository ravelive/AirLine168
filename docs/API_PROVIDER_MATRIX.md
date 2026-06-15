# API Provider Matrix

This matrix tracks legal, documented API options for AirLine168. Availability, pricing, approval requirements, and data rights can change, so each provider must be reviewed again before implementation.

| Provider | Primary use | Search fares? | Booking capable? | Taiwan-first fit | Public notes | Initial priority |
| --- | --- | --- | --- | --- | --- | --- |
| Amadeus Self-Service APIs | Flight shopping, pricing, related travel APIs | Yes, via Flight Offers Search | Possible via additional APIs and commercial setup | Strong starting point because it covers many airlines and has self-service developer onboarding | Official docs describe live flight prices and availability across 400+ airlines | P0 |
| Duffel Flights API | Flight search and booking API | Yes, via offer requests | Yes | Strong second provider for modern API ergonomics, test mode, and booking flow exploration | Official docs describe creating offer requests to search flights and a full API reference | P1 |
| Kiwi/Tequila or affiliate APIs | Flight aggregation and affiliate-style content | Yes, depending on partner access | Depends on program | Potentially useful for low-cost carrier and virtual-interline discovery, but account access and commercial terms must be confirmed | Public docs describe `/locations` and `/search`; affiliate docs also describe aggregation search endpoints | P2 |
| Aviationstack | Flight status, routes, airports, airlines, historical/live operational data | No, not a primary fare-shopping API | No | Useful for airport/airline metadata and operational status, not price comparison | Official docs describe real-time and historical global flight data | P3 |
| Direct airline official APIs | Airline-specific fares, ancillaries, direct booking | Provider-specific | Provider-specific | Important later for Taiwan carriers and major routes if official partner access is available | Must be added only when official documentation and permission are confirmed | Later |
| GDS/enterprise APIs such as Sabre or Travelport | Enterprise shopping and booking | Yes | Yes | Potentially excellent but usually heavier commercial onboarding | Better after MVP proves demand and operational scope | Later |

## Recommended integration order

1. **Amadeus adapter**: fastest path to a functioning legal flight-search MVP.
2. **Duffel adapter**: compare normalized results and prepare for booking-capable flows.
3. **Metadata layer**: add airport, airline, route, and timezone normalization.
4. **Additional providers**: add only when credentials, terms, and rate limits are clear.

## Provider adapter contract

Every adapter should expose the same capabilities object:

```ts
export interface FlightProviderCapabilities {
  provider: string;
  supportsOneWay: boolean;
  supportsRoundTrip: boolean;
  supportsMultiCity: boolean;
  supportsFlexibleDates: boolean;
  supportsCabinFilter: boolean;
  supportsPassengerTypes: boolean;
  supportsBaggageDetails: boolean;
  supportsBooking: boolean;
  requiresRepriceBeforeBooking: boolean;
}
```

Every search adapter should return normalized offers rather than provider-native payloads:

```ts
export interface FlightProviderAdapter {
  capabilities: FlightProviderCapabilities;
  search(input: FlightSearchInput): Promise<NormalizedFlightOffer[]>;
}
```

## Taiwan-first defaults

### Airports

- TPE: Taiwan Taoyuan International Airport
- TSA: Taipei Songshan Airport
- KHH: Kaohsiung International Airport
- RMQ: Taichung International Airport
- HUN: Hualien Airport
- TNN: Tainan Airport

### Initial routes to test

- TPE-NRT / TPE-HND
- TPE-KIX
- TPE-ICN / TSA-GMP
- TPE-BKK
- TPE-SIN
- TPE-HKG
- TPE-LAX / TPE-SFO

## Compliance checklist before adding a provider

- Confirm official documentation URL.
- Confirm whether fare search, booking, or only operational flight data is allowed.
- Confirm rate limits and caching restrictions.
- Confirm attribution and affiliate-link requirements.
- Confirm production approval requirements.
- Add mocked test fixtures that do not contain real customer data or secrets.
