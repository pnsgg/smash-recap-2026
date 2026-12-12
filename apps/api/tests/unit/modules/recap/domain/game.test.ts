import { CharacterFactory } from '#tests/factories/character_factory'
import { GameFactory } from '#tests/factories/game_factory'
import { describe, expect, test } from 'bun:test'
import { GameSelection } from '#recap/domain/game'
import { asEntrantId, asPlayerId } from '#libs/ids'

describe('Game - constructor', () => {
  test('initializes correctly with valid orderNum', () => {
    expect(() => GameFactory.build({ orderNum: 1 })).not.toThrow()
  })

  test.each([0, -1])('throws error if orderNum is zero or negative - %p', (orderNum) => {
    expect(() => GameFactory.build({ orderNum })).toThrow('Invalid parameter order num')
  })
})

describe('Game - getPlayerCharacters', () => {
  test('returns the character if player has a selection', () => {
    const playerId = asPlayerId('1')
    const character = CharacterFactory.build({ name: 'Fox' })
    const game = GameFactory.build({
      selections: [new GameSelection(playerId, character)],
    })

    expect(game.getPlayerCharacters(playerId)).toEqual([character])
  })

  test('returns nothing if player does not have a selection', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      selections: [],
    })

    expect(game.getPlayerCharacters(playerId)).toEqual([])
  })

  test('returns both characters of a tag game, each once', () => {
    const playerId = asPlayerId('1')
    const ahri = CharacterFactory.build({ name: 'Ahri' })
    const teemo = CharacterFactory.build({ name: 'Teemo' })
    const game = GameFactory.build({
      selections: [
        new GameSelection(playerId, ahri),
        new GameSelection(playerId, teemo),
        new GameSelection(asPlayerId('2'), ahri),
        new GameSelection(asPlayerId('2'), ahri),
      ],
    })

    expect(game.getPlayerCharacters(playerId)).toEqual([ahri, teemo])
    expect(game.getPlayerCharacters(asPlayerId('2'))).toEqual([ahri])
  })
})

describe('Game - getPlayerLossesAgainstCharacters', () => {
  test('returns nothing if winnerId is null', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      winnerId: null,
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([])
  })

  test('returns nothing if player has no selection', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      winnerId: playerId,
      selections: [],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([])
  })

  test('returns nothing if opponent has no selection', () => {
    const playerId = asPlayerId('1')
    const selection = new GameSelection(playerId, CharacterFactory.build())
    const game = GameFactory.build({
      winnerId: playerId,
      selections: [selection],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([])
  })
})

describe('Game - getPlayerLossesAgainstCharacters (1v1)', () => {
  test('returns opponent character and lost=true if player lost the game', () => {
    const playerId = asPlayerId('1')
    const opponentId = asPlayerId('2')
    const charOpponent = CharacterFactory.build({ name: 'Marth' })

    const game = GameFactory.build({
      winnerId: opponentId,
      selections: [
        new GameSelection(playerId, CharacterFactory.build()),
        new GameSelection(opponentId, charOpponent),
      ],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([{ opponentCharacter: charOpponent, lost: true }])
  })

  test('returns opponent character and lost=false if player won the game', () => {
    const playerId = asPlayerId('1')
    const opponentId = asPlayerId('2')
    const charOpponent = CharacterFactory.build({ name: 'Marth' })

    const game = GameFactory.build({
      winnerId: playerId,
      selections: [
        new GameSelection(playerId, CharacterFactory.build()),
        new GameSelection(opponentId, charOpponent),
      ],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([{ opponentCharacter: charOpponent, lost: false }])
  })
})

describe('Game - getPlayerLossesAgainstCharacters (Teams)', () => {
  test('returns opponent character and lost=true if player lost the game, ignoring teammate character', () => {
    const playerId = asPlayerId('1')
    const teammateId = asPlayerId('2')
    const opponentId1 = asPlayerId('3')
    const opponentId2 = asPlayerId('4')
    const myEntrantId = asEntrantId('team-1')
    const opponentEntrantId = asEntrantId('team-2')

    const charOpponent = CharacterFactory.build({ name: 'Fox' })

    const game = GameFactory.build({
      winnerId: opponentId1,
      selections: [
        new GameSelection(playerId, CharacterFactory.build(), myEntrantId),
        new GameSelection(teammateId, CharacterFactory.build(), myEntrantId),
        new GameSelection(opponentId1, charOpponent, opponentEntrantId),
        new GameSelection(opponentId2, CharacterFactory.build(), opponentEntrantId),
      ],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([{ opponentCharacter: charOpponent, lost: true }])
  })

  test('returns opponent character and lost=false if player won the game, ignoring teammate character', () => {
    const playerId = asPlayerId('1')
    const teammateId = asPlayerId('2')
    const opponentId1 = asPlayerId('3')
    const opponentId2 = asPlayerId('4')
    const myEntrantId = asEntrantId('team-1')
    const opponentEntrantId = asEntrantId('team-2')

    const charOpponent = CharacterFactory.build({ name: 'Fox' })

    const game = GameFactory.build({
      winnerId: playerId,
      selections: [
        new GameSelection(playerId, CharacterFactory.build(), myEntrantId),
        new GameSelection(teammateId, CharacterFactory.build(), myEntrantId),
        new GameSelection(opponentId1, charOpponent, opponentEntrantId),
        new GameSelection(opponentId2, CharacterFactory.build(), opponentEntrantId),
      ],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([{ opponentCharacter: charOpponent, lost: false }])
  })
})

describe('Game - getPlayerLossesAgainstCharacters (tag games)', () => {
  test('returns each character of the opponent once', () => {
    const playerId = asPlayerId('1')
    const opponentId = asPlayerId('2')
    const jinx = CharacterFactory.build({ name: 'Jinx' })
    const teemo = CharacterFactory.build({ name: 'Teemo' })

    const game = GameFactory.build({
      winnerId: opponentId,
      selections: [
        new GameSelection(playerId, CharacterFactory.build({ name: 'Ahri' })),
        new GameSelection(opponentId, jinx),
        new GameSelection(opponentId, teemo),
        new GameSelection(opponentId, teemo),
      ],
    })

    expect(game.getPlayerLossesAgainstCharacters(playerId)).toEqual([
      { opponentCharacter: jinx, lost: true },
      { opponentCharacter: teemo, lost: true },
    ])
  })
})

describe('Game - getStageActivity', () => {
  test('returns null if stage is null', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      stage: null,
    })

    expect(game.getStageActivity(playerId)).toBeNull()
  })

  test('returns null if winnerId is null', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      winnerId: null,
    })

    expect(game.getStageActivity(playerId)).toBeNull()
  })

  test('returns stage activity with won true if winnerId matches playerId', () => {
    const playerId = asPlayerId('1')
    const game = GameFactory.build({
      winnerId: playerId,
    })

    const result = game.getStageActivity(playerId)
    expect(result).not.toBeNull()
    expect(result!.won).toBe(true)
    expect(result!.stage).toBe(game.stage!)
  })

  test('returns stage activity with won false if winnerId does not match playerId', () => {
    const playerId = asPlayerId('1')
    const opponentId = asPlayerId('2')
    const game = GameFactory.build({
      winnerId: opponentId,
    })

    const result = game.getStageActivity(playerId)
    expect(result).not.toBeNull()
    expect(result!.won).toBe(false)
    expect(result!.stage).toBe(game.stage!)
  })
})
