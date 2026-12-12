import { describe, expect, test } from 'bun:test'
import { createStatsModule } from '#stats/index'
import { StatsService } from '#stats/service'
import { FakeKeyCounter } from '#tests/fakes/plugins/fake_key_counter'

const stats = async (keys: string[], sets: Record<string, string[]> = {}) => {
  const app = createStatsModule(new StatsService(new FakeKeyCounter(keys, sets), 2026))
  const response = await app.handle(new Request('http://localhost/stats'))
  expect(response.status).toBe(200)
  return (await response.json()) as Record<string, unknown>
}

describe('Stats', () => {
  test('counts nothing in an empty cache', async () => {
    expect(await stats([])).toEqual({
      season: { players: 0, organizers: 0 },
      cached: { players: 0, organizers: 0 },
      playersByGame: [],
      downloads: [],
    })
  })

  test('counts this season’s cached recaps by kind', async () => {
    const body = await stats([
      'recap:player:2026:1386:user/541f04fd',
      'recap:player:2026:1:user/541f04fd',
      'recap:player:2026:1386:user/830dec1e',
      'recap:organizer:2026:user/3d2f6e89',
      'recap:player:2025:1386:user/541f04fd',
      'recap:organizer:2025:user/3d2f6e89',
    ])
    expect(body.cached).toEqual({ players: 3, organizers: 1 })
  })

  test('counts the season’s recaps, including those no longer cached', async () => {
    const body = await stats(['recap:player:2026:1386:user/541f04fd'], {
      'stats:2026:recaps:player': ['recap:player:2026:1386:user/541f04fd', 'recap:player:2026:1386:user/830dec1e'],
      'stats:2026:recaps:organizer': ['recap:organizer:2026:user/3d2f6e89'],
      'stats:2025:recaps:player': ['recap:player:2025:1386:user/541f04fd'],
    })
    expect(body).toEqual({
      season: { players: 2, organizers: 1 },
      cached: { players: 1, organizers: 0 },
      playersByGame: [{ videogameId: '1386', season: 2, cached: 1 }],
      downloads: [],
    })
  })

  test('counts recaps cached before the season set had them', async () => {
    const body = await stats(
      ['recap:player:2026:1386:user/541f04fd', 'recap:player:2026:1386:user/830dec1e'],
      { 'stats:2026:recaps:player': ['recap:player:2026:1386:user/541f04fd', 'recap:player:2026:1:user/541f04fd'] }
    )
    expect(body).toEqual({
      season: { players: 3, organizers: 0 },
      cached: { players: 2, organizers: 0 },
      playersByGame: [
        { videogameId: '1386', season: 2, cached: 2 },
        { videogameId: '1', season: 1, cached: 0 },
      ],
      downloads: [],
    })
  })

  test('counts player recaps by game, most served first', async () => {
    const body = await stats(
      ['recap:player:2026:1:user/541f04fd', 'recap:player:2026:49783:user/830dec1e', 'recap:organizer:2026:user/3d2f6e89'],
      {
        'stats:2026:recaps:player': [
          'recap:player:2026:49783:user/541f04fd',
          'recap:player:2026:49783:user/830dec1e',
          'recap:player:2026:1386:user/3d2f6e89',
        ],
      }
    )
    expect(body.playersByGame).toEqual([
      { videogameId: '49783', season: 2, cached: 1 },
      { videogameId: '1', season: 1, cached: 1 },
      { videogameId: '1386', season: 1, cached: 0 },
    ])
  })

  describe('downloads', () => {
    const setup = () => {
      const app = createStatsModule(new StatsService(new FakeKeyCounter([]), 2026))
      const report = (body: unknown) =>
        app.handle(
          new Request('http://localhost/stats/downloads', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          })
        )
      const downloads = async () =>
        ((await (await app.handle(new Request('http://localhost/stats'))).json()) as { downloads: unknown[] }).downloads
      return { report, downloads }
    }

    test('counts each download and failure by format, kind, outcome and game', async () => {
      const { report, downloads } = setup()
      expect((await report({ format: 'image', kind: 'player', outcome: 'downloaded', videogameId: '1386' })).status).toBe(204)
      await report({ format: 'image', kind: 'player', outcome: 'downloaded', videogameId: '1386' })
      await report({ format: 'video', kind: 'player', outcome: 'unsupported', videogameId: '1' })
      await report({ format: 'video', kind: 'organizer', outcome: 'failed' })
      expect(await downloads()).toEqual([
        { format: 'image', kind: 'player', outcome: 'downloaded', videogameId: '1386', count: 2 },
        { format: 'video', kind: 'player', outcome: 'unsupported', videogameId: '1', count: 1 },
        { format: 'video', kind: 'organizer', outcome: 'failed', count: 1 },
      ])
    })

    test('counts organizer downloads without a game', async () => {
      const { report, downloads } = setup()
      await report({ format: 'image', kind: 'organizer', outcome: 'downloaded', videogameId: '1386' })
      expect(await downloads()).toEqual([{ format: 'image', kind: 'organizer', outcome: 'downloaded', count: 1 }])
    })

    test('rejects an unknown format, outcome or game', async () => {
      const { report, downloads } = setup()
      expect((await report({ format: 'gif', kind: 'player', outcome: 'downloaded' })).status).toBe(422)
      expect((await report({ format: 'image', kind: 'player', outcome: 'shared' })).status).toBe(422)
      expect((await report({ format: 'image', kind: 'player', outcome: 'failed', videogameId: 'melee' })).status).toBe(422)
      expect(await downloads()).toEqual([])
    })
  })
})
