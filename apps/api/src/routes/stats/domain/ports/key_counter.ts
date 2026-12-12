/** What the stats need from the cache: its keys, sets that remember them, and counters. */
export interface KeyCounter {
  /** Keys matching a pattern, where `*` matches anything. */
  keys: (pattern: string) => Promise<string[]>
  /** Adds members to a set. */
  add: (key: string, members: string[]) => Promise<unknown>
  /** A set's members. */
  members: (key: string) => Promise<string[]>
  /** Adds one to a counter in a hash. */
  increment: (key: string, field: string) => Promise<unknown>
  /** Every counter in a hash. */
  counters: (key: string) => Promise<Record<string, number>>
}
