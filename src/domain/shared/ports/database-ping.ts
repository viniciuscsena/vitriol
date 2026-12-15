/** Minimal liveness check against the persistence layer. */
export interface DatabasePing {
  /** Resolves when the database answers a trivial query; rejects otherwise. */
  ping(): Promise<void>;
}
