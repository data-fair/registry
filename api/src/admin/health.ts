// the health checks of the registry API's own dependencies
import type { HealthCheck } from '@data-fair/lib-express'
import mongo from '#mongo'
import { filesStorage } from '../files-storage/index.ts'

export const ownChecks = (): HealthCheck[] => [
  { name: 'mongodb', fn: async () => { await mongo.db.command({ ping: 1 }) } },
  // the artefacts' storage (fs or s3): a lookup of a missing path still reaches the backend
  { name: 'files-storage', fn: async () => { await filesStorage.exists('_health-check') } }
]
