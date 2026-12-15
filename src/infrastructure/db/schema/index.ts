/**
 * Drizzle schema entry point. Each bounded context adds its own file and
 * re-exports it here so drizzle-kit sees the whole database in one place.
 *
 * Phase 0 ships no tables on purpose: the first migration lands with Phase 1 (users, sessions).
 */
export {};
