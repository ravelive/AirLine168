#!/usr/bin/env node
import { loadEnvFile } from './env.js';
import { createProvidersFromEnv } from './providers/index.js';
import { searchFlights } from './search.js';

loadEnvFile();

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.origin || !args.destination || !args.departureDate) {
  printUsage();
  process.exit(args.help ? 0 : 1);
}

try {
  const result = await searchFlights(args, createProvidersFromEnv());
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

function parseArgs(argv) {
  const parsed = {};

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') parsed.help = true;
    else if (arg.startsWith('--')) {
      const key = arg.slice(2);
      parsed[key] = argv[index + 1];
      index += 1;
    }
  }

  return parsed;
}

function printUsage() {
  console.log(`Usage:
  npm run search -- --origin TPE --destination NRT --departureDate 2026-08-01 [--returnDate 2026-08-05] [--adults 1] [--currency TWD]

Required environment variables for live Amadeus searches:
  AMADEUS_CLIENT_ID
  AMADEUS_CLIENT_SECRET`);
}
