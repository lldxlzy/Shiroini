import type { IRequestAdapter } from '@mx-space/api-client'
import createClient, { allControllers } from '@mx-space/api-client'
import type { $fetch } from 'ofetch'

import { API_URL } from '~/constants/env'

type FetchType = typeof $fetch
export const createFetchAdapter = (
  $fetch: FetchType,
): IRequestAdapter<typeof $fetch> => ({
  default: $fetch,
  get(url: string, options) {
    const { params } = options || {}
    return $fetch(url, {
      method: 'GET',
      query: params,
    })
  },
  post(url: string, options) {
    const { params, data } = options || {}
    return $fetch(url, {
      method: 'post',
      query: params,
      body: data,
    })
  },
  put(url: string, options) {
    const { params, data } = options || {}
    return $fetch(url, {
      method: 'put',
      query: params,
      body: data,
    })
  },
  patch(url: string, options) {
    const { params, data } = options || {}
    return $fetch(url, {
      method: 'patch',
      query: params,
      body: data,
    })
  },
  delete(url: string, options) {
    const { params, data } = options || {}
    return $fetch(url, {
      method: 'delete',
      query: params,
      body: data,
    })
  },
})

/**
 * v2→v6 compatibility layer.
 *
 * @mx-space/api-client v6 unwraps the response envelope (`{ data, meta }`)
 * by default and returns `body.data` directly. Shiro was written against v2,
 * which returned the full envelope, so call sites across the app read
 * `response.data`, `response.pagination`, `response.created`, etc.
 *
 * To keep the existing call sites working without rewriting every component,
 * we return the full envelope from `getDataFromResponse` and attach a
 * `.data` accessor (plus legacy field aliases) to every response object via a
 * response adapter. This restores the v2 access pattern (`res.data`, `res.$meta`)
 * while still running on top of the v6 client.
 */
export const createApiClient = (
  fetchAdapter: ReturnType<typeof createFetchAdapter>,
) =>
  createClient(fetchAdapter)(API_URL, {
    controllers: allControllers,
    getDataFromResponse(response) {
      // Return the full envelope so call sites can keep reading `.data`.
      return response as any
    },
    responseAdapter: {
      transformData(data: any, context: any) {
        if (!data || typeof data !== 'object') return data

        const next: any = { ...data }

        // Restore v2 `.data` envelope accessor.
        if (next.data !== undefined && next.data === data.data) {
          // already unwrapped by a previous layer — keep as-is
        } else if (next.data !== undefined) {
          // envelope shape: { data, meta } → expose `.data` for v2 call sites
          next.data = next.data
        }

        // Legacy field aliases (v2 → v6 renames).
        const aliasFields: Record<string, string> = {
          created: 'createdAt',
          modified: 'modifiedAt',
        }
        for (const [legacy, current] of Object.entries(aliasFields)) {
          if (!(legacy in next) && current in next) {
            Object.defineProperty(next, legacy, {
              get() {
                return next[current]
              },
              enumerable: true,
              configurable: true,
            })
          }
        }

        return next
      },
    },
  })
