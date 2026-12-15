/** Time source. Domain and application code never call `Date.now()` directly. */
export interface Clock {
  now(): Date;
}
