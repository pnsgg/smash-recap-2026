import { Elysia } from 'elysia'
import { downloadEventSchema, statsResponseSchema } from '#stats/model'
import { StatsService, statsService } from '#stats/service'

export const createStatsModule = (service: StatsService = statsService) =>
  new Elysia({ prefix: '/stats', normalize: 'typebox' })
    .model({ 'Stats.StatsResponse': statsResponseSchema, 'Stats.DownloadEvent': downloadEventSchema })
    .get('', {
      response: { 200: 'Stats.StatsResponse' },
    }, () => service.recapCounts())
    .post('/downloads', {
      body: 'Stats.DownloadEvent',
    }, async ({ body, status }) => {
      await service.recordDownload(body)
      return status(204)
    })

export const statsModule = createStatsModule()
