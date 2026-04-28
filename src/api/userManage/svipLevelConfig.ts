import type {
  SvipLevelConfigExactListRequest,
  SvipLevelConfigExactRecord,
  SvipLevelConfigPageRequest,
  SvipLevelConfigRecord,
  SvipLevelConfigUpsertRequest
} from '@/views/userManage/svipLevelConfig/types'
import { http } from '@/utils/http'

export const getSvipLevelConfigPage = (data: SvipLevelConfigPageRequest) =>
  http.request<ApiBaseResponse<BaseListResponse<SvipLevelConfigRecord>>>(
    'post',
    '/api/auth/svip/level-config/page',
    { data }
  )

export const getSvipLevelConfigNextEffectiveMonth = () =>
  http.request<ApiBaseResponse<string>>(
    'get',
    '/api/auth/svip/level-config/nextEffectiveMonth'
  )

export const getSvipLevelConfigExactList = (
  params: SvipLevelConfigExactListRequest
) =>
  http.request<ApiBaseResponse<SvipLevelConfigExactRecord[]>>(
    'get',
    '/api/auth/svip/level-config/list',
    { params }
  )

export const upsertNextMonthSvipLevelConfig = (
  data: SvipLevelConfigUpsertRequest
) =>
  http.request<ApiBaseResponse>(
    'post',
    '/api/auth/svip/level-config/upsertNextMonth',
    { data }
  )
