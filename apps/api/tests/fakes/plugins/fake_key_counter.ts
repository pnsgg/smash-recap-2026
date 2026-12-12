import type { KeyCounter } from '#stats/domain/ports/key_counter'

/** Fixed keys, matched against Redis-style patterns where `*` matches anything, and sets that grow. */
export class FakeKeyCounter implements KeyCounter {
  private readonly sets: Map<string, Set<string>>
  private readonly hashes = new Map<string, Map<string, number>>()

  constructor(
    private readonly cachedKeys: string[],
    sets: Record<string, string[]> = {}
  ) {
    this.sets = new Map(Object.entries(sets).map(([key, members]) => [key, new Set(members)]))
  }

  async keys(pattern: string) {
    const regex = new RegExp(`^${pattern.split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`)
    return this.cachedKeys.filter((key) => regex.test(key))
  }

  async add(key: string, members: string[]) {
    const set = this.sets.get(key) ?? new Set<string>()
    for (const member of members) set.add(member)
    this.sets.set(key, set)
    return members.length
  }

  async members(key: string) {
    return [...(this.sets.get(key) ?? [])]
  }

  async increment(key: string, field: string) {
    const hash = this.hashes.get(key) ?? new Map<string, number>()
    hash.set(field, (hash.get(field) ?? 0) + 1)
    this.hashes.set(key, hash)
    return hash.get(field)
  }

  async counters(key: string) {
    return Object.fromEntries(this.hashes.get(key) ?? [])
  }
}
