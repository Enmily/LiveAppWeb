import type {
  DirectSeedingItem,
  DirectSeedingListFilter
} from '@/views/liveManage/living/types'
import { http } from '@/utils/http'

export const getDirectSeedingList = (params: DirectSeedingListFilter) =>
  http.request<BaseResponse<BaseListResponse<DirectSeedingItem>>>(
    'get',
    '/kiti-live/api/admin/direct-seeding/list',
    { params }
  )

export const auditDirectSeedingImage = (params: {
  directSeedingId: string
  type: number
}) =>
  http.request<BaseResponse>(
    'get',
    '/kiti-live/api/admin/direct-seeding/imageAudit',
    { params }
  )

export const dissolveDirectSeeding = (data: {
  roomId: string
  dissolve: string
}) =>
  http.request<BaseResponse>(
    'post',
    '/kiti-live/api/admin/direct-seeding/dissolve',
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
  http.request<BaseResponse>(
    'put',
    '/kiti-live/api/admin/direct-seeding/edit',
    { data }
  )

export const queryUserNameByDirectSeedingId = (params: {
  directSeedingId: string
}) =>
  http.request<BaseResponse>(
    'get',
    '/kiti-live/api/admin/direct-seeding/queryNameByDirectSeedingId',
    { params }
  )
