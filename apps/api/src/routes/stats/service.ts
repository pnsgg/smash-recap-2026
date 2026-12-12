import { env } from '#env'
import { RedisKeyCounter } from '#libs/redis/key_counter'
import { recapKey } from '#recap/store'
import type { KeyCounter } from '#stats/domain/ports/key_counter'
import {
  DOWNLOAD_FORMATS,
  DOWNLOAD_KINDS,
  DOWNLOAD_OUTCOMES,
  type DownloadEvent,
  type StatsResponse,
} from '#stats/model'
import { annotate, append } from '#plugins/wide_event'

export const downloadsKey = (year: number) => `stats:${year}:downloads`

const includes = <T extends string>(values: readonly T[], value: string | undefined): value is T =>
  values.includes(value as T)

/**
 * How many recaps exist: over the whole season (every distinct recap served, kept in a set that never
 * expires), and in the cache right now (computed within the last RECAP_TTL_SECONDS). Every cached recap
 * belongs to the season too, so the cached ones are added to its set before it is counted: the season
 * total can never fall below the cached one, and recaps cached before the set existed are not missed.
 */
export class StatsService {
  constructor(
    private readonly counter: KeyCounter,
    private readonly year: number
  ) {}

  async recapCounts(): Promise<StatsResponse> {
    const [players, organizers, downloads] = await Promise.all([
      this.tally(recapKey.allPlayers(this.year), recapKey.seasonPlayers(this.year)),
      this.tally(recapKey.allOrganizers(this.year), recapKey.seasonOrganizers(this.year)),
      this.downloads(),
    ])
    return {
      season: { players: players.season.length, organizers: organizers.season.length },
      cached: { players: players.cached.length, organizers: organizers.cached.length },
      playersByGame: this.byGame(players.season, players.cached),
      downloads,
    }
  }

  async recordDownload({ format, kind, outcome, videogameId }: DownloadEvent) {
    const game = kind === 'player' ? videogameId : undefined
    annotate({ download: { format, kind, outcome, videogame_id: game } })
    const key = downloadsKey(this.year)
    await this.counter
      .increment(key, [format, kind, outcome, game ?? ''].join(':'))
      .catch((error: unknown) => append('stats', 'redis_errors', { step: 'increment', key, error }))
  }

  private async downloads(): Promise<StatsResponse['downloads']> {
    const key = downloadsKey(this.year)
    const counters = await this.counter.counters(key).catch((error: unknown) => {
      append('stats', 'redis_errors', { step: 'counters', key, error })
      return {}
    })
    return Object.entries(counters).flatMap(([field, count]) => {
      const [format, kind, outcome, videogameId] = field.split(':')
      if (!includes(DOWNLOAD_FORMATS, format) || !includes(DOWNLOAD_KINDS, kind) || !includes(DOWNLOAD_OUTCOMES, outcome)) {
        return []
      }
      return [{ format, kind, outcome, ...(videogameId ? { videogameId } : {}), count }]
    })
  }

  /** One kind of recap: the cached keys, then the season's keys once the cached ones are in its set. Never throws. */
  private async tally(cachedPattern: string, seasonKey: string) {
    const failure = (step: 'keys' | 'add' | 'members', key: string) => (error: unknown) => {
      append('stats', 'redis_errors', { step, key, error })
    }
    const cached = await this.counter.keys(cachedPattern).catch((error: unknown) => {
      failure('keys', cachedPattern)(error)
      return []
    })
    await this.counter.add(seasonKey, cached).catch(failure('add', seasonKey))
    const members = await this.counter.members(seasonKey).catch((error: unknown) => {
      failure('members', seasonKey)(error)
      return []
    })
    return { cached, season: [...new Set([...members, ...cached])] }
  }

  private byGame(season: string[], cached: string[]) {
    const games = new Map<string, { season: number; cached: number }>()
    const count = (keys: string[], field: 'season' | 'cached') => {
      for (const key of keys) {
        const videogameId = key.split(':')[3]
        if (!videogameId) continue
        const game = games.get(videogameId) ?? { season: 0, cached: 0 }
        game[field] += 1
        games.set(videogameId, game)
      }
    }
    count(season, 'season')
    count(cached, 'cached')
    return [...games]
      .map(([videogameId, counts]) => ({ videogameId, ...counts }))
      .sort((a, b) => b.season - a.season || b.cached - a.cached)
  }
}

export const statsService = new StatsService(new RedisKeyCounter(), env.RECAP_YEAR)
