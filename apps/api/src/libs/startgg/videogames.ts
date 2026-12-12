const GAMES_WITHOUT_STAGES: ReadonlySet<string> = new Set([
  '1', // Melee
  '5', // Brawl
  '24', // Rivals of Aether
  '53945', // Rivals of Aether II
  '49783', // TEKKEN 8
  '43868', // Street Fighter 6
  '64423', // 2XKO
])

export const tracksStages = (videogameId: string): boolean => !GAMES_WITHOUT_STAGES.has(videogameId)
