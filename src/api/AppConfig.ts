import type { AppConfigData, FilterParams } from '@/types/AppConfig'
import { http } from '@/utils/http'

/** 获取列表 */
export const getList = (data: FilterParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/zhongben-admin/config/config/getCommonConfigList',
    {
      data
    }
  )

/** 增删改 */
export const addOrUpdate = (data: AppConfigData) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/zhongben-admin/config/config/addOrUpdateCommonConfig',
    {
      data
    }
  )
