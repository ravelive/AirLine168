import { AmadeusProvider } from './amadeus.js';

export function createProvidersFromEnv(env = process.env) {
  const providers = [];

  providers.push(new AmadeusProvider({
    clientId: env.AMADEUS_CLIENT_ID,
    clientSecret: env.AMADEUS_CLIENT_SECRET,
    baseUrl: env.AMADEUS_BASE_URL
  }));

  return providers;
}
