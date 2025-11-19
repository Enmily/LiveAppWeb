import type {
  GameConfigAddFormData,
  GameConfigEditFormData,
  GameConfigListItem
} from '@/views/game/gameActivityConfig/types'
import { downloadBlob } from '@kiti/utils'
import { http } from '@/utils/http'

/**
 * 列表
 */
export const activityPageList = data =>
  http.request<BaseResponse<BaseListResponse<GameConfigListItem>>>(
    'post',
    '/api/goldRushActivityInfo/activityPage',
    {
      data
    }
  )

/**
 * 新增
 */
export const saveActivityApi = (data: GameConfigAddFormData) =>
  http.request<BaseResponse>('post', '/api/goldRushActivityInfo/saveActivity', {
    data
  })

/**
 * 编辑
 */
export const editActivityApi = (data: GameConfigEditFormData) =>
  http.request<BaseResponse>('post', 'api/goldRushActivityInfo/editActivity', {
    data
  })

/**
 * 活动成员excel导出
 */
export const activityMemberExportApi = (data: { activityId: number }) =>
  http
    .request<Blob>(
      'post',
      `/api/goldRushActivityInfo/activityMemberExport?activityId=${data.activityId}`,
      {
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '列表.xls')
    })

export const activityDetailApi = (data: { activityId: number }) =>
  http.request<BaseResponse<GameConfigListItem>>(
    'post',
    `/api/goldRushActivityInfo/activityDetail?activityId=${data.activityId}`
  )

export const activityRankRewardExportApi = (data: { activityId: number }) =>
  http
    .request<Blob>(
      'post',
      `/api/goldRushActivityInfo/activityRankRewardExport?activityId=${data.activityId}`,
      {
        responseType: 'blob'
      }
    )
    .then(res => {
      downloadBlob(res, '列表.xls')
    })
