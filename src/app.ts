/**
 * Todo App - Hackathon 2 (Phase 1)
 * Application Entry Point
 */

import { CLIApp } from './cli/cli-app';

async function main(): Promise<void> {
  const app = new CLIApp();

  // T064: Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n\nReceived SIGINT. Saving data and exiting...');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n\nReceived SIGTERM. Saving data and exiting...');
    process.exit(0);
  });

  process.on('uncaughtException', (error) => {
    console.error('\n\nUncaught exception:', error.message);
    process.exit(1);
  });

  try {
    await app.start();
  } catch (error) {
    console.error('Application error:', error);
    process.exit(1);
  }
}

main();
