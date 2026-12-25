import { createManifestResponse } from '@/lib/manifest'

export const dynamic = 'force-static'

export const GET = () => createManifestResponse('pt-br')
