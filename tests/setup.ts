// tests/setup.ts

import { beforeAll } from 'vitest';
import * as dotenv from 'dotenv';
import * as path from 'path';

beforeAll(() => {
  // Load environment variables from .env file
  const envPath = path.resolve(process.cwd(), '.env');
  dotenv.config({ path: envPath });

  // Verify required variables are set
  if (!process.env.ANTHROPIC_MODEL) {
    console.warn(
      '⚠️  ANTHROPIC_MODEL not set in .env - using test default'
    );
    process.env.ANTHROPIC_MODEL = 'claude-sonnet-4-20250514';
  }

  // For tests, we don't need a real API key, but the orchestrator checks for it
  if (!process.env.ANTHROPIC_API_KEY && !process.env.AWS_ACCESS_KEY_ID) {
    console.warn(
      '⚠️  No API credentials found in .env - using test placeholder'
    );
    process.env.ANTHROPIC_API_KEY = 'test-api-key-placeholder';
  }

  console.log(`✓ Test environment configured`);
  console.log(`  Model: ${process.env.ANTHROPIC_MODEL}`);
  console.log(`  API Key: ${process.env.ANTHROPIC_API_KEY ? '***' + process.env.ANTHROPIC_API_KEY.slice(-4) : 'not set'}`);
});