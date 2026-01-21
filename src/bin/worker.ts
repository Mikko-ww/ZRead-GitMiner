#!/usr/bin/env node

import { createSDK } from '../api/sdk/index.js';

async function main() {
  const sdk = createSDK();

  console.log('Starting ZRead-GitMiner worker...');

  process.on('SIGINT', async () => {
    console.log('\nShutting down worker...');
    await sdk.stopWorker();
    await sdk.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\nShutting down worker...');
    await sdk.stopWorker();
    await sdk.close();
    process.exit(0);
  });

  try {
    await sdk.startWorker();
    console.log('Worker started successfully. Press Ctrl+C to stop.');
  } catch (error) {
    console.error('Failed to start worker:', (error as Error).message);
    await sdk.close();
    process.exit(1);
  }
}

main();
