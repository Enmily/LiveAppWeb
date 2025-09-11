import type {
  LevelConfigFormData,
  LevelConfigListItem,
  LevelConfigListParams
} from '@/views/user/levelConfig/types'
import { http } from '@/utils/http'

export const getLevelConfigList = (params: LevelConfigListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<LevelConfigListItem>>>(
    'get',
    'zhongben-admin/levelConfig/levelConfig/list',
    {
      params
    }
  )

export const addLevelConfig = (data: LevelConfigFormData) =>
  http.request<ApiBaseResponse<BaseListResponse<LevelConfigListItem>>>(
    'post',
    'zhongben-admin/levelConfig/levelConfig/add',
    {
      data
    }
  )

export const updateLevelConfig = (data: LevelConfigFormData) =>
  http.request<ApiBaseResponse<BaseListResponse<LevelConfigListItem>>>(
    'put',
    'zhongben-admin/levelConfig/levelConfig/edit',
    {
      data
    }
  )
