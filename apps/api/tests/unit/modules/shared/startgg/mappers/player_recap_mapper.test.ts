import { describe, expect, test } from 'bun:test'
import { BracketType } from '#recap/domain/bracket_type'
import { EventType } from '#recap/domain/event_type'
import {
  asEventId,
  asGameId,
  asPlayerId,
  asSetId,
  asTournamentId,
} from '#libs/ids'
import {
  mapCharacterImages,
  mapEmptyPlayer,
  mapPlayerRecap,
} from '#libs/startgg/mappers/player_recap_mapper'
import type { EventResult } from '#libs/startgg/mappers/player_recap_mapper'

describe('PlayerRecapMapper - skips events with mapping errors and counts them', () => {
  const playerId = asPlayerId('player-123')
  const playerHeader = {
    gamerTag: 'Rouxchov',
    prefix: 'PNS',
  }

  test('mapEmptyPlayer initializes player with empty tournaments list', () => {
    const result = mapEmptyPlayer(playerId, playerHeader)
    expect(result.id).toBe(playerId)
    expect(result.gamerTag).toBe('Rouxchov')
    expect(result.prefix).toBe('PNS')
    expect(result.tournaments).toHaveLength(0)
  })

  test('successfully maps valid player events payload with sets, games, and selections', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-1',
        name: 'Ultimate Singles',
        type: 1,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: false,
        videogame: {
          id: '1386',
          name: 'Super Smash Bros. Ultimate',
        },
        phases: [
          {
            phaseOrder: 1,
            phaseGroups: {
              nodes: [
                {
                  id: null,
                  bracketType: 'DOUBLE_ELIMINATION',
                },
              ],
            },
          },
        ],
        tournament: {
          id: 'tournament-1',
          name: 'PNS BloomBagarre',
          lat: 43.6,
          lng: 1.433333,
          city: 'Toulouse',
          addrState: 'Occitanie',
          countryCode: 'FR',
          startAt: 1783188000,
          timezone: 'Europe/Paris',
          images: [{ url: 'https://images.start.gg/images/tournament/1/logo.png' }],
        },
        userEntrant: {
          id: 'entrant-1',
          name: 'PNS | Rouxchov',
          isDisqualified: false,
          initialSeedNum: 10,
          players: [{ id: 'player-123' }],
          standing: {
            placement: 9,
          },
          paginatedSets: {
            pageInfo: { totalPages: 1 },
            nodes: [
              {
                id: 'set-1',
                winnerId: 22253157,
                round: 2,
                fullRoundText: 'Winners Round 2',
                bestOf: 3,
                completedAt: 1785278000,
                phaseGroup: {
                  bracketType: 'DOUBLE_ELIMINATION',
                },
                slots: [
                  {
                    entrant: {
                      id: '22253157',
                      name: 'Dapoce',
                      isDisqualified: false,
                      initialSeedNum: 19,
                      players: [
                        {
                          id: '3739330',
                        },
                      ],
                      standing: {
                        placement: 17,
                      },
                    },
                    seed: {
                      seedNum: 19,
                    },
                    standing: {
                      stats: {
                        score: {
                          value: 2,
                        },
                      },
                    },
                  },
                  {
                    entrant: {
                      id: 'entrant-1',
                      name: 'PNS | Rouxchov',
                      isDisqualified: false,
                      initialSeedNum: 10,
                      players: [
                        {
                          id: 'player-123',
                        },
                      ],
                      standing: {
                        placement: 9,
                      },
                    },
                    seed: {
                      seedNum: 10,
                    },
                    standing: {
                      stats: {
                        score: {
                          value: 1,
                        },
                      },
                    },
                  },
                ],
                games: [
                  {
                    id: 'game-1',
                    orderNum: 1,
                    winnerId: 22253157,
                    stage: {
                      id: '378',
                      name: 'Pokémon Stadium 2',
                    },
                    selections: [
                      {
                        entrant: {
                          id: '22253157',
                        },
                        character: {
                          id: '1337',
                          name: 'Wolf',
                        },
                        participant: {
                          player: {
                            id: '3739330',
                          },
                        },
                        selectionType: 'CHARACTER',
                      },
                      {
                        entrant: {
                          id: 'entrant-1',
                        },
                        character: {
                          id: '1530',
                          name: 'Banjo-Kazooie',
                        },
                        participant: null,
                        selectionType: 'CHARACTER',
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      },
    ]

    const characterImages = mapCharacterImages([
      {
        id: 1337,
        images: [
          { url: 'https://images.start.gg/wolf-render.png', type: 'icon' },
          { url: 'https://images.start.gg/wolf-stock.png', type: 'stockIcon' },
        ],
      },
    ])
    const { player: result } = mapPlayerRecap(
      playerId,
      { ...playerHeader, avatarUrl: 'https://images.start.gg/rouxchov.jpg' },
      rawEvents,
      characterImages
    )

    expect(result.id).toBe(playerId)
    expect(result.avatarUrl).toBe('https://images.start.gg/rouxchov.jpg')
    expect(result.tournaments).toHaveLength(1)

    const tournament = result.tournaments[0]
    expect(tournament.id).toBe(asTournamentId('tournament-1'))
    expect(tournament.imageUrl).toBe('https://images.start.gg/images/tournament/1/logo.png')
    expect(tournament.name).toBe('PNS BloomBagarre')
    expect(tournament.address?.city).toBe('Toulouse')
    expect(tournament.address?.state).toBe('Occitanie')
    expect(tournament.address?.countryCode).toBe('FR')
    expect(tournament.address?.latitude).toBe(43.6)
    expect(tournament.address?.longitude).toBe(1.433333)
    expect(tournament.timezone).toBe('Europe/Paris')

    const event = tournament.events[0]
    expect(event.id).toBe(asEventId('event-1'))
    expect(event.name).toBe('Ultimate Singles')
    expect(event.eventType).toBe(EventType.SINGLES)
    expect(event.lastBracketType).toBe(BracketType.DOUBLE_ELIMINATION)
    expect(event.participants).toHaveLength(2)

    const set = event.sets[0]
    expect(set.id).toBe(asSetId('set-1'))
    expect(set.round).toBe(2)
    expect(set.fullRoundText).toBe('Winners Round 2')
    expect(set.bestOf).toBe(3)
    expect(set.winnerId).toBe(asPlayerId('3739330'))
    expect(set.bracketType).toBe(BracketType.DOUBLE_ELIMINATION)
    expect(set.games).toHaveLength(1)

    const game = set.games[0]
    expect(game.id).toBe(asGameId('game-1'))
    expect(game.orderNum).toBe(1)
    expect(game.winnerId).toBe(asPlayerId('3739330'))
    expect(game.stage?.name).toBe('Pokémon Stadium 2')
    expect(game.selections).toHaveLength(2)

    const sel1 = game.selections[0]
    expect(sel1.playerId).toBe(asPlayerId('3739330'))
    expect(sel1.character.name).toBe('Wolf')
    expect(sel1.character.images).toEqual({
      renderUrl: 'https://images.start.gg/wolf-render.png',
      stockIconUrl: 'https://images.start.gg/wolf-stock.png',
    })

    const sel2 = game.selections[1]
    expect(sel2.playerId).toBe(playerId)
    expect(sel2.character.name).toBe('Banjo-Kazooie')
    // Not in the lookup: the character is still mapped, without pictures
    expect(sel2.character.images).toEqual({ renderUrl: null, stockIconUrl: null })
  })

  test('a player without an avatar maps to a null avatarUrl', () => {
    const result = mapEmptyPlayer(playerId, playerHeader)
    expect(result.avatarUrl).toBeNull()
  })

  test('successfully maps Teams events payload', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-2',
        name: 'Ultimate Teams',
        type: 5,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: true,
        videogame: { id: '1386', name: 'Super Smash Bros. Ultimate' },
        phases: [
          {
            phaseOrder: 1,
            phaseGroups: {
              nodes: [
                {
                  id: null,
                  bracketType: 'DOUBLE_ELIMINATION',
                },
              ],
            },
          },
        ],
        tournament: {
          id: 'tournament-1',
          name: 'PNS BloomBagarre',
          lat: null,
          lng: null,
          city: null,
          addrState: null,
          countryCode: null,
          startAt: 1783188000,
          timezone: 'Europe/Paris',
          images: null,
        },
        userEntrant: {
          id: 'entrant-1',
          name: 'PNS | Rouxchov',
          isDisqualified: false,
          initialSeedNum: 1,
          standing: { placement: 1 },
          players: [{ id: 'player-123' }],
          paginatedSets: null,
        },
      },
    ]

    const { player: result } = mapPlayerRecap(playerId, playerHeader, rawEvents)
    expect(result.tournaments[0].address).toBeNull()
    expect(result.tournaments[0].imageUrl).toBeNull()
    expect(result.tournaments[0].events[0].eventType).toBe(EventType.TEAMS)
  })

  test('filters out disqualified entrants', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-1',
        name: 'Disqualified Event',
        type: 1,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: false,
        videogame: { id: '1386', name: 'Game' },
        phases: [
          {
            phaseOrder: 1,
            phaseGroups: {
              nodes: [
                {
                  id: null,
                  bracketType: 'DOUBLE_ELIMINATION',
                },
              ],
            },
          },
        ],
        tournament: {
          id: 't1',
          name: 'T1',
          lat: null,
          lng: null,
          city: null,
          addrState: null,
          countryCode: null,
          startAt: 0,
          timezone: null,
          images: null,
        },
        userEntrant: {
          id: 'entrant-1',
          name: 'Rouxchov',
          isDisqualified: true,
          initialSeedNum: 10,
          players: null,
          standing: { placement: 9 },
          paginatedSets: null,
        },
      },
    ]

    const { player: result } = mapPlayerRecap(playerId, playerHeader, rawEvents)
    expect(result.tournaments[0].events).toHaveLength(0)
  })

  test('skips events missing userEntrant or userEntrant.id', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-1',
        name: 'Event',
        type: 1,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: false,
        videogame: { id: '1386', name: 'Game' },
        phases: null,
        tournament: {
          id: 't1',
          name: 'T1',
          lat: null,
          lng: null,
          city: null,
          addrState: null,
          countryCode: null,
          startAt: 0,
          timezone: null,
          images: null,
        },
        userEntrant: null,
      },
    ]

    const { player: result } = mapPlayerRecap(playerId, playerHeader, rawEvents)
    expect(result.tournaments[0].events).toHaveLength(0)
  })

  test('skips sets with no competitors', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-1',
        name: 'Event',
        type: 1,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: false,
        videogame: { id: '1386', name: 'Game' },
        phases: [
          {
            phaseOrder: 1,
            phaseGroups: {
              nodes: [
                {
                  id: null,
                  bracketType: 'DOUBLE_ELIMINATION',
                },
              ],
            },
          },
        ],
        tournament: {
          id: 't1',
          name: 'T1',
          lat: null,
          lng: null,
          city: null,
          addrState: null,
          countryCode: null,
          startAt: 0,
          timezone: null,
          images: null,
        },
        userEntrant: {
          id: 'entrant-1',
          name: 'Rouxchov',
          isDisqualified: false,
          initialSeedNum: 10,
          players: [{ id: 'player-123' }],
          standing: { placement: 9 },
          paginatedSets: {
            pageInfo: { totalPages: 1 },
            nodes: [
              {
                id: 'set-1',
                winnerId: 22253157,
                round: 2,
                fullRoundText: 'Winners Round 2',
                bestOf: null,
                completedAt: 1785278000,
                phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
                slots: [],
                games: [],
              },
            ],
          },
        },
      },
    ]

    const { player: result } = mapPlayerRecap(playerId, playerHeader, rawEvents)
    expect(result.tournaments[0].events[0].sets).toHaveLength(0)
  })

  test('skips invalid character selections gracefully', () => {
    const rawEvents: EventResult[] = [
      {
        id: 'event-1',
        name: 'Event',
        type: 1,
        slug: null,
        numEntrants: null,
        state: null,
        isOnline: false,
        videogame: { id: '1386', name: 'Game' },
        phases: [
          {
            phaseOrder: 1,
            phaseGroups: {
              nodes: [
                {
                  id: null,
                  bracketType: 'DOUBLE_ELIMINATION',
                },
              ],
            },
          },
        ],
        tournament: {
          id: 't1',
          name: 'T1',
          lat: null,
          lng: null,
          city: null,
          addrState: null,
          countryCode: null,
          startAt: 0,
          timezone: null,
          images: null,
        },
        userEntrant: {
          id: 'entrant-1',
          name: 'Rouxchov',
          isDisqualified: false,
          initialSeedNum: 10,
          players: [{ id: 'player-123' }],
          standing: { placement: 9 },
          paginatedSets: {
            pageInfo: { totalPages: 1 },
            nodes: [
              {
                id: 'set-1',
                winnerId: 12345,
                round: 2,
                fullRoundText: 'Winners Round 2',
                bestOf: null,
                completedAt: 1785278000,
                phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
                slots: [
                  {
                    entrant: {
                      id: '12345',
                      name: 'Rouxchov',
                      isDisqualified: false,
                      initialSeedNum: null,
                      standing: { placement: 9 },
                      players: [{ id: 'player-123' }],
                    },
                    seed: null,
                    standing: null,
                  },
                ],
                games: [
                  {
                    id: 'game-1',
                    orderNum: 1,
                    winnerId: 12345,
                    stage: null,
                    selections: [
                      null, // should continue
                      {
                        entrant: null,
                        character: null,
                        participant: null,
                        selectionType: null,
                      },
                    ],
                  },
                ],
              },
            ],
          },
        },
      },
    ]

    const { player: result } = mapPlayerRecap(playerId, playerHeader, rawEvents)
    expect(result.tournaments[0].events[0].sets[0].games[0].selections).toHaveLength(0)
  })

  type MockEvent = {
    id?: string | null
    slug?: string | null
    name?: string | null
    type?: number | null
    numEntrants?: number | null
    state?: string | null
    isOnline?: boolean | null
    videogame: {
      id?: string | null
      name?: string | null
    }
    phases?:
      | {
          phaseOrder?: number | null
          phaseGroups?: {
            nodes?:
              | {
                  id?: string | null
                  bracketType?: string | null
                }[]
              | null
          } | null
        }[]
      | null
    tournament?: {
      id?: string | null
      name?: string | null
      lat?: number | null
      lng?: number | null
      city?: string | null
      addrState?: string | null
      countryCode?: string | null
      startAt?: number | null
    } | null
    userEntrant: {
      id?: string | null
      name?: string | null
      isDisqualified?: boolean | null
      initialSeedNum?: number | null
      players?: { id?: string | null }[] | null
      standing: {
        placement?: number | null
      }
      paginatedSets?: {
        nodes?:
          | {
              id?: string | null
              winnerId?: string | number | null
              round?: number | null
              fullRoundText?: string | null
              completedAt?: number | null
              phaseGroup?: {
                bracketType?: string | null
              } | null
              slots?:
                | {
                    entrant?: {
                      id?: string | null
                      name?: string | null
                      isDisqualified?: boolean | null
                      initialSeedNum?: number | null
                      standing?: {
                        placement?: number | null
                      } | null
                      players?: { id?: string | null }[] | null
                    } | null
                    seed?: {
                      seedNum?: number | null
                    } | null
                    standing?: {
                      stats?: {
                        score?: {
                          value?: number | null
                        } | null
                      } | null
                    } | null
                  }[]
                | null
              games?:
                | {
                    id?: string | null
                    orderNum?: number | null
                    winnerId?: string | number | null
                    stage?: {
                      id?: string | null
                      name?: string | null
                    } | null
                    selections?:
                      | {
                          entrant?: {
                            id?: string | null
                          } | null
                          character?: {
                            id?: string | null
                            name?: string | null
                          } | null
                          participant?: {
                            player?: {
                              id?: string | null
                            } | null
                          } | null
                          selectionType?: string | null
                        }[]
                      | null
                  }[]
                | null
            }[]
          | null
      } | null
    }
  }

  const makeBaseEvent = (): MockEvent => ({
    id: 'event-1',
    name: 'Event',
    type: 1,
    slug: null,
    numEntrants: null,
    state: null,
    isOnline: false,
    videogame: { id: '1386', name: 'Game' },
    phases: [
      {
        phaseOrder: 1,
        phaseGroups: {
          nodes: [
            {
              id: null,
              bracketType: 'DOUBLE_ELIMINATION',
            },
          ],
        },
      },
    ],
    tournament: {
      id: 't1',
      name: 'T1',
      lat: null,
      lng: null,
      city: null,
      addrState: null,
      countryCode: null,
      startAt: 0,
    },
    userEntrant: {
      id: 'entrant-1',
      name: 'Rouxchov',
      isDisqualified: false,
      initialSeedNum: 10,
      players: [{ id: 'player-123' }],
      standing: { placement: 9 },
      paginatedSets: null,
    },
  })

  test('videogame ID is missing', () => {
    const event = makeBaseEvent()
    event.videogame.id = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('videogame name is missing', () => {
    const event = makeBaseEvent()
    event.videogame.name = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('standing placement is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.standing.placement = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('initial seed number is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.initialSeedNum = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('entrant name is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.name = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('event ID is missing', () => {
    const event = makeBaseEvent()
    event.id = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('event name is missing', () => {
    const event = makeBaseEvent()
    event.name = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('event type is missing', () => {
    const event = makeBaseEvent()
    event.type = null
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('an event start.gg has not completed maps as not completed, a completed one as completed', () => {
    const active = makeBaseEvent()
    active.state = 'ACTIVE'
    const done = makeBaseEvent()
    done.state = 'COMPLETED'
    const [a, d] = [active, done].map(
      (e) => mapPlayerRecap(playerId, playerHeader, [e as EventResult]).player.tournaments[0]!.events[0]!
    )
    expect(a.isCompleted).toBe(false)
    expect(d.isCompleted).toBe(true)
  })

  test("the event keeps start.gg's slug", () => {
    const event = makeBaseEvent()
    event.slug = 'tournament/kagaribi-15/event/singles'
    const mapped = mapPlayerRecap(playerId, playerHeader, [event as EventResult]).player.tournaments[0]!.events[0]!
    expect(mapped.slug).toBe('tournament/kagaribi-15/event/singles')
  })

  test('event type code is unsupported', () => {
    const event = makeBaseEvent()
    event.type = 3
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('competitor name is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.paginatedSets = {
      nodes: [
        {
          id: 'set-1',
          winnerId: 'entrant-2',
          round: 1,
          fullRoundText: 'Winners 1',
          phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
          slots: [
            {
              entrant: {
                id: 'entrant-2',
                name: null,
                players: [{ id: 'player-456' }],
              },
            },
          ],
        },
      ],
    }
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('set ID is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.paginatedSets = {
      nodes: [
        {
          id: null,
          winnerId: 'entrant-1',
          round: 1,
          fullRoundText: 'Winners 1',
          phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
          slots: [
            {
              entrant: {
                id: 'entrant-1',
                name: 'Rouxchov',
                players: [{ id: 'player-123' }],
              },
            },
          ],
        },
      ],
    }
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('set fullRoundText is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.paginatedSets = {
      nodes: [
        {
          id: 'set-1',
          winnerId: 'entrant-1',
          round: 1,
          fullRoundText: null,
          phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
          slots: [
            {
              entrant: {
                id: 'entrant-1',
                name: 'Rouxchov',
                players: [{ id: 'player-123' }],
              },
            },
          ],
        },
      ],
    }
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })

  test('game orderNum is missing', () => {
    const event = makeBaseEvent()
    event.userEntrant.paginatedSets = {
      nodes: [
        {
          id: 'set-1',
          winnerId: 'entrant-1',
          round: 1,
          fullRoundText: 'Winners 1',
          phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
          slots: [
            {
              entrant: {
                id: 'entrant-1',
                name: 'Rouxchov',
                players: [{ id: 'player-123' }],
              },
            },
          ],
          games: [
            {
              id: 'game-1',
              orderNum: null,
              winnerId: 'entrant-1',
              stage: null,
              selections: [],
            },
          ],
        },
      ],
    }
    const { skippedEventCount } = mapPlayerRecap(playerId, playerHeader, [event as EventResult])
    expect(skippedEventCount).toBe(1)
  })
})

describe('PlayerRecapMapper - set seeds', () => {
  const playerId = asPlayerId('player-123')
  const opponentId = asPlayerId('player-456')
  const playerHeader = { gamerTag: 'Licane', prefix: null }

  type SlotSeeds = { phaseSeed: number | null; eventSeed: number | null }

  /** One event with a single set the player won against the opponent. */
  const eventWithSet = (mine: SlotSeeds, theirs: SlotSeeds, theirScore = 1): EventResult => ({
    id: 'event-1',
    name: '1v1 Ultimate (FULL BO5)',
    type: 1,
    slug: null,
    numEntrants: null,
    state: null,
    isOnline: false,
    videogame: { id: '1386', name: 'Super Smash Bros. Ultimate' },
    phases: [
      {
        phaseOrder: 1,
        phaseGroups: { nodes: [{ id: null, bracketType: 'DOUBLE_ELIMINATION' }] },
      },
    ],
    tournament: {
      id: 'tournament-1',
      name: 'Le Parthenon #6',
      lat: null,
      lng: null,
      city: null,
      addrState: null,
      countryCode: null,
      startAt: 1783188000,
      timezone: null,
      images: null,
    },
    userEntrant: {
      id: '1',
      name: 'Licane',
      isDisqualified: false,
      initialSeedNum: mine.eventSeed ?? 1,
      players: [{ id: playerId }],
      standing: { placement: 17 },
      paginatedSets: {
        pageInfo: { totalPages: 1 },
        nodes: [
          {
            id: 'set-1',
            winnerId: 1,
            round: 1,
            fullRoundText: 'Winners Round 1',
            bestOf: null,
            completedAt: 1783190000,
            phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
            slots: [
              {
                entrant: {
                  id: '1',
                  name: 'Licane',
                  isDisqualified: false,
                  initialSeedNum: mine.eventSeed,
                  players: [{ id: playerId }],
                  standing: { placement: 17 },
                },
                seed: mine.phaseSeed === null ? null : { seedNum: mine.phaseSeed },
                standing: { stats: { score: { value: 3 } } },
              },
              {
                entrant: {
                  id: '2',
                  name: 'lucali',
                  isDisqualified: false,
                  initialSeedNum: theirs.eventSeed,
                  players: [{ id: opponentId }],
                  standing: { placement: 25 },
                },
                seed: theirs.phaseSeed === null ? null : { seedNum: theirs.phaseSeed },
                standing: { stats: { score: { value: theirScore } } },
              },
            ],
            games: [],
          },
        ],
      },
    },
  })

  const mapSet = (mine: SlotSeeds, theirs: SlotSeeds) => {
    const { player } = mapPlayerRecap(playerId, playerHeader, [eventWithSet(mine, theirs)])
    return player.tournaments[0].events[0].sets[0]
  }

  test('bestOf is null when start.gg leaves it out', () => {
    const event = eventWithSet({ phaseSeed: 1, eventSeed: 1 }, { phaseSeed: 2, eventSeed: 2 })
    const rawSet = event.userEntrant!.paginatedSets!.nodes![0]!
    delete (rawSet as { bestOf?: number | null }).bestOf

    const { player } = mapPlayerRecap(playerId, playerHeader, [event])
    expect(player.tournaments[0].events[0].sets[0].bestOf).toBeNull()
  })

  test('compares event seeds, not the seeds of the phase the set is played in', () => {
    // A secondary bracket reseeded 1-32: phase seed 32 beats phase seed 1,
    // but in the event the winner was seeded 96 and the loser 128.
    const set = mapSet({ phaseSeed: 32, eventSeed: 96 }, { phaseSeed: 1, eventSeed: 128 })

    expect(set.competitors.get(playerId)?.seed?.initialSeed).toBe(96)
    expect(set.competitors.get(opponentId)?.seed?.initialSeed).toBe(128)
    expect(set.upsetFactor()).toBeLessThanOrEqual(0)
    expect(set.isUpset()).toBe(false)
  })

  test('still finds an upset between event seeds', () => {
    const set = mapSet({ phaseSeed: 1, eventSeed: 33 }, { phaseSeed: 2, eventSeed: 1 })
    expect(set.upsetFactor()).toBeGreaterThan(0)
  })

  test('an opponent without an event seed has no seed instead of seed 1', () => {
    const set = mapSet({ phaseSeed: 32, eventSeed: 96 }, { phaseSeed: null, eventSeed: null })

    expect(set.competitors.get(opponentId)?.seed).toBeNull()
    expect(set.upsetFactor()).toBeNull()
    expect(set.isUpset()).toBe(false)
  })

  test('an opponent DQ in this set (score -1) is no upset, even if they are not DQ from the event', () => {
    // Slay O'Clock #62 Losers Final: event seed 11 beats seed 1 by DQ, displayScore "DQ", no games.
    const { player } = mapPlayerRecap(playerId, playerHeader, [
      eventWithSet({ phaseSeed: 3, eventSeed: 11 }, { phaseSeed: 1, eventSeed: 1 }, -1),
    ])
    const set = player.tournaments[0].events[0].sets[0]

    expect(set.isPlayerDisqualified(opponentId)).toBe(true)
    expect(set.isPlayerDisqualified(playerId)).toBe(false)
    expect(set.competitors.get(opponentId)?.score).toBe(0)
    expect(set.upsetFactor()).toBeNull()
    expect(set.isCleanSweep()).toBe(false)
  })

  test('the opponent participant falls back to the phase seed when the event seed is missing', () => {
    const { player } = mapPlayerRecap(playerId, playerHeader, [
      eventWithSet({ phaseSeed: 32, eventSeed: 96 }, { phaseSeed: 1, eventSeed: null }),
    ])
    const opponent = player.tournaments[0].events[0].participants.find((p) => p.playerId === opponentId)
    expect(opponent?.seed.initialSeed).toBe(1)
    expect(opponent?.seed.finalPlacement).toBe(25)
  })
})

describe('PlayerRecapMapper - stages', () => {
  const playerId = asPlayerId('player-123')
  const playerHeader = { gamerTag: 'Rouxchov', prefix: null }

  const eventFor = (videogame: { id: string; name: string }): EventResult => ({
    id: 'event-1',
    name: 'Singles',
    type: 1,
    slug: null,
    numEntrants: null,
    state: null,
    isOnline: false,
    videogame,
    phases: [{ phaseOrder: 1, phaseGroups: { nodes: [{ id: null, bracketType: 'DOUBLE_ELIMINATION' }] } }],
    tournament: {
      id: 'tournament-1',
      name: 'PNS BloomBagarre',
      lat: null,
      lng: null,
      city: null,
      addrState: null,
      countryCode: null,
      startAt: 1783188000,
      timezone: 'Europe/Paris',
      images: [],
    },
    userEntrant: {
      id: 'entrant-1',
      name: 'Rouxchov',
      isDisqualified: false,
      initialSeedNum: 10,
      players: [{ id: 'player-123' }],
      standing: { placement: 9 },
      paginatedSets: {
        pageInfo: { totalPages: 1 },
        nodes: [
          {
            id: 'set-1',
            winnerId: 2,
            round: 2,
            fullRoundText: 'Winners Round 2',
            bestOf: 3,
            completedAt: 1785278000,
            phaseGroup: { bracketType: 'DOUBLE_ELIMINATION' },
            slots: [
              {
                entrant: {
                  id: '2',
                  name: 'Dapoce',
                  isDisqualified: false,
                  initialSeedNum: 19,
                  players: [{ id: '3739330' }],
                  standing: { placement: 17 },
                },
                seed: { seedNum: 19 },
                standing: { stats: { score: { value: 2 } } },
              },
              {
                entrant: {
                  id: 'entrant-1',
                  name: 'Rouxchov',
                  isDisqualified: false,
                  initialSeedNum: 10,
                  players: [{ id: 'player-123' }],
                  standing: { placement: 9 },
                },
                seed: { seedNum: 10 },
                standing: { stats: { score: { value: 1 } } },
              },
            ],
            games: [
              {
                id: 'game-1',
                orderNum: 1,
                winnerId: 2,
                stage: { id: '999', name: 'Arena' },
                selections: [],
              },
            ],
          },
        ],
      },
    },
  })

  const firstGame = (videogame: { id: string; name: string }) =>
    mapPlayerRecap(playerId, playerHeader, [eventFor(videogame)]).player.tournaments[0].events[0].sets[0]
      .games[0]

  test('keeps stages for games that track them', () => {
    expect(firstGame({ id: '1386', name: 'Super Smash Bros. Ultimate' }).stage?.name).toBe('Arena')
  })

  test('ignores stages for TEKKEN 8', () => {
    expect(firstGame({ id: '49783', name: 'TEKKEN 8' }).stage).toBeNull()
  })

  test('ignores stages for Street Fighter 6', () => {
    expect(firstGame({ id: '43868', name: 'Street Fighter 6' }).stage).toBeNull()
  })

  test('ignores stages for 2XKO', () => {
    expect(firstGame({ id: '64423', name: '2XKO' }).stage).toBeNull()
  })

  describe('mixed events', () => {
    const pick = (entrantId: string, characterId: string, name: string) => ({
      entrant: { id: entrantId },
      participant: null,
      character: { id: characterId, name },
    })

    const mixedEvent = (myPlayers: { id: string }[]): EventResult => {
      const event = structuredClone(eventFor({ id: '64423', name: '2XKO' }))
      const entrant = event.userEntrant!
      const set = entrant.paginatedSets!.nodes![0]!
      event.type = 7
      entrant.players = myPlayers
      set.slots![1]!.entrant!.players = myPlayers
      set.games![0]!.selections = [
        pick('entrant-1', '2714', 'Ahri'),
        pick('entrant-1', '2796', 'Teemo'),
        pick('2', '2712', 'Jinx'),
        pick('2', '2796', 'Teemo'),
      ] as NonNullable<NonNullable<typeof set.games>[number]>['selections']
      return event
    }

    const mapped = (myPlayers: { id: string }[]) =>
      mapPlayerRecap(playerId, playerHeader, [mixedEvent(myPlayers)]).player.tournaments[0]!.events[0]!

    test('counts a solo entry like singles, with both champions of each game', () => {
      const event = mapped([{ id: 'player-123' }])
      expect(event.isTeams()).toBe(false)
      expect(event.getPlayerCharacters(playerId).map((c) => c.name)).toEqual(['Ahri', 'Teemo'])
      expect(event.getPlayerLossesAgainstCharacters(playerId).map((r) => r.opponentCharacter.name)).toEqual([
        'Jinx',
        'Teemo',
      ])
    })

    test('counts a duo entry like teams, without the champions start.gg does not tie to a player', () => {
      const event = mapped([{ id: 'player-123' }, { id: 'partner-456' }])
      expect(event.isTeams()).toBe(true)
      expect(event.getPlayerCharacters(playerId)).toEqual([])
    })
  })
})
