import type {
  DirectSeedingItem,
  DirectSeedingListFilter
} from '@/views/liveManage/living/types'
import { http } from '@/utils/http'

export const getDirectSeedingList = (params: DirectSeedingListFilter) =>
  http.request<ApiBaseResponse<BaseListResponse<DirectSeedingItem>>>(
    'get',
    '/zhongben-admin/directSeeding/directSeeding/list',
    { params }
  )

export const auditDirectSeedingImage = (params: {
  directSeedingId: string
  type: number
}) =>
  http.request<ApiBaseResponse>(
    'get',
    '/zhongben-admin/directSeeding/directSeeding/imageAudit',
    { params }
  )

export const dissolveDirectSeeding = (data: { id: string; dissolve: string }) =>
  http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/directSeeding/directSeeding/dissolveAudit',
    { data }
  )

export const addDirectSeeding = (data: {
  userId: string
  image: string
  recordVideo: string
  recordVideoCover?: string
  recordVideoTime?: number
}) =>
  http.request<ApiBaseResponse>(
    'post',
    '/zhongben-admin/directSeeding/directSeeding/add',
    { data }
  )

export const editDirectSeeding = (data: {
  id: string
  userId: string
  image: string
  recordVideo: string
  recordVideoCover?: string
  recordVideoTime?: number
}) =>
  http.request<ApiBaseResponse>(
    'put',
    '/zhongben-admin/directSeeding/directSeeding/edit',
    { data }
  )

export const queryUserNameByDirectSeedingId = (params: {
  directSeedingId: string
}) =>
  http.request<ApiBaseResponse>(
    'get',
    '/zhongben-admin/directSeeding/directSeeding/queryNameByDirectSeedingId',
    { params }
  )
