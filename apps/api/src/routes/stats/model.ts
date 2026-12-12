import { t, type UnwrapSchema } from 'elysia'

const recapCountsSchema = t.Object({
  players: t.Number({ description: 'Player recaps (one per player and game)' }),
  organizers: t.Number({ description: 'Tournament organizer recaps' }),
})
export type RecapCounts = UnwrapSchema<typeof recapCountsSchema>

const gameCountsSchema = t.Object({
  videogameId: t.String({ description: 'start.gg videogame ID' }),
  season: t.Number({ description: 'Distinct player recaps of this game served this season' }),
  cached: t.Number({ description: 'Player recaps of this game in the cache now' }),
})

export const DOWNLOAD_FORMATS = ['image', 'video'] as const
export const DOWNLOAD_KINDS = ['player', 'organizer'] as const
export const DOWNLOAD_OUTCOMES = ['downloaded', 'failed', 'unsupported'] as const

const downloadFields = {
  format: t.UnionEnum(DOWNLOAD_FORMATS, { description: 'What was rendered' }),
  kind: t.UnionEnum(DOWNLOAD_KINDS, { description: 'Whose recap it was' }),
  outcome: t.UnionEnum(DOWNLOAD_OUTCOMES, {
    description: 'Handed to the browser to save, failed to render, or the browser cannot render it',
  }),
}

export const downloadEventSchema = t.Object({
  ...downloadFields,
  videogameId: t.Optional(t.String({ pattern: '^[0-9]{1,6}$', description: 'start.gg videogame ID, player recaps only' })),
})
export type DownloadEvent = UnwrapSchema<typeof downloadEventSchema>

const downloadCountSchema = t.Object({
  ...downloadFields,
  videogameId: t.Optional(t.String({ description: 'start.gg videogame ID, player recaps only' })),
  count: t.Number(),
})

export const statsResponseSchema = t.Object({
  season: t.Object(recapCountsSchema.properties, { description: 'Distinct recaps served this season' }),
  cached: t.Object(recapCountsSchema.properties, {
    description: 'Recaps in the cache now: those computed within the cache lifetime (24 hours)',
  }),
  playersByGame: t.Array(gameCountsSchema, { description: 'Player recaps per game, most served this season first' }),
  downloads: t.Array(downloadCountSchema, { description: 'Recap images and videos rendered this season, by outcome' }),
})
export type StatsResponse = UnwrapSchema<typeof statsResponseSchema>
