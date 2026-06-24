import type {
  FilterCreatePayload,
  FilterRecord,
  FilterSearchParams,
  FilterStatusUpdatePayload,
  FilterUpdatePayload,
  RuleFieldDict
} from '@/views/platform/whiteListCenter/filter/types'
import { http } from '@/utils/http'

/** 过滤条件字段字典 */
export const getRuleFields = () =>
  http.request<ApiBaseResponse<RuleFieldDict[]>>(
    'get',
    '/kiti-app2/config/white-list-center/dict/rule-fields'
  )

/** 过滤器分页列表 */
export const getFilterPage = (data: FilterSearchParams & PageRequestParams) =>
  http.request<ApiBaseResponse<BaseListResponse<FilterRecord>>>(
    'post',
    '/kiti-app2/config/white-list-center/filter/page',
    { data }
  )

/** 过滤器详情 */
export const getFilterDetail = (data: { filterId: number }) =>
  http.request<ApiBaseResponse<FilterRecord>>(
    'post',
    '/kiti-app2/config/white-list-center/filter/detail',
    { data }
  )

/** 新建过滤器 */
export const createFilter = (data: FilterCreatePayload) =>
  http.request<ApiBaseResponse<{ filterId: number; success: boolean }>>(
    'post',
    '/kiti-app2/config/white-list-center/filter/create',
    { data }
  )

/** 编辑过滤器 */
export const updateFilter = (data: FilterUpdatePayload) =>
  http.request<ApiBaseResponse<{ success: boolean }>>(
    'post',
    '/kiti-app2/config/white-list-center/filter/update',
    { data }
  )

/** 启停过滤器 */
export const updateFilterStatus = (data: FilterStatusUpdatePayload) =>
  http.request<ApiBaseResponse<{ success: boolean }>>(
    'post',
    '/kiti-app2/config/white-list-center/filter/status/update',
    { data }
  )
