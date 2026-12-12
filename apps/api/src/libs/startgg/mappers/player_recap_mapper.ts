import type { ResultOf } from 'gql.tada'
import { Address } from '#recap/domain/address'
import { BracketTypeHelper } from '#recap/domain/bracket_type'
import { Character, NO_CHARACTER_IMAGES } from '#recap/domain/character'
import type { CharacterImages } from '#recap/domain/character'
import { Event } from '#recap/domain/event'
import { EventType } from '#recap/domain/event_type'
import { Game, GameSelection } from '#recap/domain/game'
import { Participant } from '#recap/domain/participant'
import { Player } from '#recap/domain/player'
import { Seed } from '#recap/domain/seed'
import { Set, SetPlayer } from '#recap/domain/set'
import { Stage } from '#recap/domain/stage'
import { Tournament } from '#recap/domain/tournament'
import { Videogame } from '#recap/domain/videogame'
import {
  asCharacterId,
  asEntrantId,
  asEventId,
  asGameId,
  asParticipantId,
  asPlayerId,
  asSetId,
  asStageId,
  asTournamentId,
  asVideogameId,
} from '#libs/ids'
import type { PlayerId } from '#libs/ids'
import type { getEvent } from '#libs/startgg/queries/get_event'
import { tracksStages } from '#libs/startgg/videogames'
import { append } from '#plugins/wide_event'

export type EventResult = Exclude<ResultOf<typeof getEvent>['event'], null | undefined>
type EntrantResult = Exclude<EventResult['userEntrant'], null | undefined>
type PhasesResult = Exclude<EventResult['phases'], null | undefined>
type PaginatedSets = Exclude<EntrantResult['paginatedSets'], null | undefined>
type SetResult = Exclude<
  Exclude<PaginatedSets['nodes'], null | undefined>[number],
  null | undefined
>
type GameResult = Exclude<Exclude<SetResult['games'], null | undefined>[number], null | undefined>

export type CharacterImageLookup = ReadonlyMap<string, CharacterImages>

type PlayerHeader = {
  gamerTag: string
  prefix: string | null
  avatarUrl?: string | null
}

export function mapPlayerRecap(
  playerId: PlayerId,
  playerHeader: PlayerHeader,
  rawEvents: EventResult[],
  characterImages: CharacterImageLookup = new Map()
): { player: Player; skippedEventCount: number } {
  const tournamentsMap = new Map<
    string,
    {
      tournament: Exclude<EventResult['tournament'], null | undefined>
      events: EventResult[]
    }
  >()

  for (const rawEvent of rawEvents) {
    if (!rawEvent.tournament || !rawEvent.tournament.id) continue
    const tournamentId = rawEvent.tournament.id.toString()
    if (!tournamentsMap.has(tournamentId)) {
      tournamentsMap.set(tournamentId, {
        tournament: rawEvent.tournament,
        events: [],
      })
    }
    tournamentsMap.get(tournamentId)!.events.push(rawEvent)
  }

  const tournaments: Tournament[] = []
  let skippedEventCount = 0

  for (const [, group] of tournamentsMap) {
    const rawTournament = group.tournament
    const events: Event[] = []

    for (const rawEvent of group.events) {
      try {
        const mappedEvent = mapEvent(rawEvent, playerId, characterImages)
        if (mappedEvent) events.push(mappedEvent)
      } catch (error) {
        append('recap', 'skipped_events', { event_id: rawEvent.id?.toString() ?? null, error })
        skippedEventCount++
      }
    }

    const rawTournamentId = rawTournament.id?.toString()
    if (!rawTournamentId) throw new Error('Tournament ID is missing')

    const rawTournamentName = rawTournament.name
    if (!rawTournamentName) throw new Error('Tournament name is missing')

    tournaments.push(
      new Tournament({
        id: asTournamentId(rawTournamentId),
        name: rawTournamentName,
        address:
          rawTournament.lat !== null ||
          rawTournament.lng !== null ||
          rawTournament.city ||
          rawTournament.addrState ||
          rawTournament.countryCode
            ? new Address({
                city: rawTournament.city || null,
                state: rawTournament.addrState || null,
                countryCode: rawTournament.countryCode || null,
                latitude: rawTournament.lat
                  ? Number.parseFloat(rawTournament.lat.toString())
                  : null,
                longitude: rawTournament.lng
                  ? Number.parseFloat(rawTournament.lng.toString())
                  : null,
              })
            : null,
        startDate: new Date(((rawTournament.startAt as number) || 0) * 1000),
        timezone: rawTournament.timezone,
        imageUrl: rawTournament.images?.[0]?.url ?? null,
        events,
      })
    )
  }

  return {
    player: new Player({
      id: playerId,
      gamerTag: playerHeader.gamerTag,
      prefix: playerHeader.prefix,
      avatarUrl: playerHeader.avatarUrl,
      tournaments,
    }),
    skippedEventCount,
  }
}

export function mapEmptyPlayer(playerId: PlayerId, playerHeader: PlayerHeader): Player {
  return new Player({
    id: playerId,
    gamerTag: playerHeader.gamerTag,
    prefix: playerHeader.prefix,
    avatarUrl: playerHeader.avatarUrl,
    tournaments: [],
  })
}

export function mapCharacterImages(
  characters: ReadonlyArray<{
    id?: string | number | null
    images?: ReadonlyArray<{ url?: string | null; type?: string | null } | null> | null
  } | null>
): CharacterImageLookup {
  const lookup = new Map<string, CharacterImages>()
  for (const character of characters) {
    if (!character?.id) continue
    const url = (type: string) => character.images?.find((image) => image?.type === type)?.url ?? null
    lookup.set(character.id.toString(), { renderUrl: url('icon'), stockIconUrl: url('stockIcon') })
  }
  return lookup
}

function getEventFinalBracketType(
  phases: PhasesResult | null | undefined
): string | null | undefined {
  if (!phases) return null

  const validPhases = phases.filter(
    (phase): phase is NonNullable<typeof phase> => phase !== null && phase.phaseOrder !== null
  )
  if (validPhases.length === 0) return null

  const finalPhase = validPhases.reduce((latest, phase) =>
    phase.phaseOrder! > latest.phaseOrder! ? phase : latest
  )

  return finalPhase.phaseGroups?.nodes?.[0]?.bracketType
}

// TODO: Prevent throws as it block the entire recap generation
function mapEvent(
  rawEvent: EventResult,
  targetPlayerId: PlayerId,
  characterImages: CharacterImageLookup
): Event | null {
  if (rawEvent.userEntrant?.isDisqualified) return null

  const userEntrant = rawEvent.userEntrant
  if (!userEntrant || !userEntrant.id) return null

  const videogameId = rawEvent.videogame?.id?.toString()
  if (!videogameId) throw new Error('Cannot map event. Reason: Videogame ID is missing')

  const videogameName = rawEvent.videogame?.name
  if (!videogameName) throw new Error('Cannot map event. Reason: Videogame name is missing')

  const videogame = new Videogame(asVideogameId(videogameId), videogameName)

  const rawBracketType = getEventFinalBracketType(rawEvent.phases)
  const bracketType = BracketTypeHelper.fromString(rawBracketType)
  const placement = userEntrant.standing?.placement
  if (placement === null || placement === undefined)
    throw new Error('Cannot map event. Reason: User entrant placement is missing')
  const initialSeedNum = userEntrant.initialSeedNum
  if (initialSeedNum === null)
    throw new Error('Cannot map event. Reason: User entrant initial seed is missing')

  const seed = new Seed(initialSeedNum, placement)

  const entrantIdToPlayerId = new Map<string, PlayerId>()
  const participantsMap = new Map<string, Participant>()

  entrantIdToPlayerId.set(userEntrant.id.toString(), targetPlayerId)
  if (!userEntrant.name) throw new Error('Cannot map event. Reason: User entrant name is missing')
  participantsMap.set(
    userEntrant.id.toString(),
    new Participant({
      id: asParticipantId(userEntrant.id.toString()),
      playerId: targetPlayerId,
      name: userEntrant.name,
      seed,
    })
  )

  const eventId = rawEvent.id?.toString()
  if (!eventId) throw new Error('Cannot map event. Reason: Event ID is missing')

  const eventName = rawEvent.name
  if (!eventName) throw new Error('Cannot map event. Reason: Event name is missing')

  const rawEventType = rawEvent.type
  if (rawEventType === null) {
    throw new Error('Cannot map event. Reason: Event type is missing')
  }

  const isDuoEntry = (userEntrant.players?.length ?? 0) > 1

  let eventType: EventType
  if (rawEventType === 1) {
    eventType = EventType.SINGLES
  } else if (rawEventType === 2 || rawEventType === 5) {
    eventType = EventType.TEAMS
  } else if (rawEventType === 7) {
    eventType = isDuoEntry ? EventType.TEAMS : EventType.SINGLES
  } else {
    throw new Error(`Cannot map event. Reason: Unsupported event type code: ${rawEventType}`)
  }

  const sets: Set[] = []
  const rawSets = userEntrant.paginatedSets?.nodes || []
  for (const rawSet of rawSets) {
    if (!rawSet) continue
    const mappedSet = mapSet(
      rawSet,
      eventId,
      entrantIdToPlayerId,
      participantsMap,
      targetPlayerId,
      characterImages,
      tracksStages(videogameId),
      rawEventType === 7 && isDuoEntry ? userEntrant.id.toString() : null
    )
    if (mappedSet) sets.push(mappedSet)
  }

  return new Event({
    id: asEventId(eventId),
    slug: rawEvent.slug ?? null,
    name: eventName,
    videogame,
    isOnline: !!rawEvent.isOnline,
    eventType,
    lastBracketType: bracketType,
    participants: Array.from(participantsMap.values()),
    sets,
    numEntrants: rawEvent.numEntrants ?? 0,
    isCompleted: rawEvent.state === null || rawEvent.state === 'COMPLETED',
  })
}

function mapSet(
  rawSet: SetResult,
  eventId: string,
  entrantIdToPlayerId: Map<string, PlayerId>,
  participantsMap: Map<string, Participant>,
  targetPlayerId: PlayerId,
  characterImages: CharacterImageLookup,
  stagesTracked: boolean,
  unattributedPicksOf: string | null
): Set | null {
  const competitors = new Map<PlayerId, SetPlayer>()

  for (const slot of rawSet.slots || []) {
    if (!slot || !slot.entrant) continue
    const entrant = slot.entrant
    if (!entrant.id || !entrant.players) continue

    const players = entrant.players
    const hasTargetPlayer = players.some(
      (player) =>
        player?.id !== undefined &&
        player.id !== null &&
        asPlayerId(player.id.toString()) === targetPlayerId
    )
    const activePlayer = hasTargetPlayer
      ? players.find(
          (player) =>
            player?.id !== undefined &&
            player.id !== null &&
            asPlayerId(player.id.toString()) === targetPlayerId
        )
      : players.find((player) => player?.id !== undefined && player.id !== null)

    if (!activePlayer || !activePlayer.id) continue
    const playerId = asPlayerId(activePlayer.id.toString())

    entrantIdToPlayerId.set(entrant.id.toString(), playerId)

    // Upsets compare event seeds: `slot.seed` is the seed in the set's phase, which events
    // reset for Top 32 / Top 8 / secondary brackets.
    const eventSeed = entrant.initialSeedNum || null
    const rawScore = slot.standing?.stats?.score?.value ?? 0
    const score = Math.max(0, rawScore)
    const finalPlacement = entrant.standing?.placement || 1

    competitors.set(
      playerId,
      new SetPlayer({
        playerId,
        seed: eventSeed === null ? null : new Seed(eventSeed, finalPlacement),
        score,
        // `entrant.isDisqualified` is a DQ from the whole event; start.gg marks a DQ in this set
        // alone with a score of -1 (the set's displayScore reads "DQ").
        isDisqualified: !!entrant.isDisqualified || rawScore < 0,
      })
    )

    if (!participantsMap.has(entrant.id.toString())) {
      if (entrant.name === null) throw new Error('Cannot map set. Reason: Entrant name is missing')
      participantsMap.set(
        entrant.id.toString(),
        new Participant({
          id: asParticipantId(entrant.id.toString()),
          playerId,
          name: entrant.name,
          seed: new Seed(eventSeed ?? (slot.seed?.seedNum || 1), finalPlacement),
        })
      )
    }
  }

  if (competitors.size === 0) return null

  const winnerId = rawSet.winnerId ? entrantIdToPlayerId.get(rawSet.winnerId.toString()) : null
  if (!winnerId) return null

  const games: Game[] = []
  for (const rawGame of rawSet.games || []) {
    if (!rawGame) continue
    const mappedGame = mapGame(rawGame, entrantIdToPlayerId, characterImages, stagesTracked, unattributedPicksOf)
    if (mappedGame) games.push(mappedGame)
  }

  const setId = rawSet.id?.toString()
  if (!setId) throw new Error('Cannot map set. Reason: Set ID is missing')

  const fullRoundText = rawSet.fullRoundText
  if (!fullRoundText) throw new Error('Cannot map set. Reason: Set fullRoundText is missing')

  const bracketType = BracketTypeHelper.fromString(rawSet.phaseGroup?.bracketType)

  return new Set({
    id: asSetId(setId),
    eventId: asEventId(eventId),
    competitors,
    winnerId,
    round: rawSet.round || 0,
    fullRoundText,
    bestOf: rawSet.bestOf ?? null,
    games,
    completedAt: rawSet.completedAt ? new Date((rawSet.completedAt as number) * 1000) : null,
    bracketType,
  })
}

function mapGame(
  rawGame: GameResult,
  entrantIdToPlayerId: Map<string, PlayerId>,
  characterImages: CharacterImageLookup,
  stagesTracked: boolean,
  unattributedPicksOf: string | null
): Game | null {
  const gameWinnerPlayerId = rawGame.winnerId
    ? entrantIdToPlayerId.get(rawGame.winnerId.toString())
    : null

  let stage: Stage | null = null
  if (stagesTracked && rawGame.stage) {
    const stageId = rawGame.stage.id?.toString()
    if (!stageId) throw new Error('Stage ID is missing')

    const stageName = rawGame.stage.name
    if (!stageName) throw new Error('Stage name is missing')

    stage = new Stage(asStageId(stageId), stageName)
  }

  const selections: GameSelection[] = []
  for (const selection of rawGame.selections || []) {
    if (!selection || !selection.entrant || !selection.character || !selection.entrant.id) continue

    let playerId: PlayerId | undefined
    if (selection.participant?.player?.id) {
      playerId = asPlayerId(selection.participant.player.id.toString())
    } else if (selection.entrant.id.toString() === unattributedPicksOf) {
      continue
    } else {
      playerId = entrantIdToPlayerId.get(selection.entrant.id.toString())
    }
    if (!playerId) continue

    const characterId = selection.character.id?.toString()
    if (!characterId) throw new Error('Character ID is missing')

    const characterName = selection.character.name
    if (!characterName) throw new Error('Character name is missing')

    selections.push(
      new GameSelection(
        playerId,
        new Character(
          asCharacterId(characterId),
          characterName,
          characterImages.get(characterId) ?? NO_CHARACTER_IMAGES
        ),
        asEntrantId(selection.entrant.id.toString())
      )
    )
  }

  const gameId = rawGame.id?.toString()
  if (!gameId) throw new Error('Game ID is missing')

  const orderNum = rawGame.orderNum
  if (orderNum === null) throw new Error('Cannot map game. Reason: orderNum is missing')

  return new Game({
    id: asGameId(gameId),
    orderNum,
    winnerId: gameWinnerPlayerId || null,
    stage,
    selections,
  })
}
