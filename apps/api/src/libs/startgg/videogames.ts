const GAMES_WITHOUT_STAGES: ReadonlySet<string> = new Set(['49783'])

export const tracksStages = (videogameId: string): boolean => !GAMES_WITHOUT_STAGES.has(videogameId)
