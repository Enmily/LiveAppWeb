import type {
  GameConfigAddFormData,
  GameConfigEditFormData,
  GameConfigListItem,
  GameConfigMemberOperation,
  GameConfigTeamLeaderOperation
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
export const activityRankRewardExportApi = (data: { calendarGameId: number }) =>
  http
    .request<Blob>(
      'post',
      `/api/goldRushActivityInfo/activityRankRewardExport?calendarGameId=${data.calendarGameId}`,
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

export const memberOperationsApi = (data: GameConfigMemberOperation) =>
  http.request<BaseResponse>(
    'post',
    '/api/goldRushActivityInfo/memberOperations',
    {
      data
    }
  )

export const teamLeaderOperationsApi = (data: GameConfigTeamLeaderOperation) =>
  http.request<BaseResponse>(
    'post',
    '/api/goldRushActivityInfo/teamLeaderOperations',
    {
      data
    }
  )

export const specifiedGameOptionsApi = () =>
  http.request<BaseResponse<any>>(
    'get',
    '/kiti-wallet/api/admin/game/get-simple-game-list'
  )

export const activityDeleteInfoApi = (data: {
  activityId: number
  deleteType: string
  calendarId?: number
  calendarGameId?: number
}) =>
  http.request<BaseResponse>(
    'post',
    '/api/goldRushActivityInfo/activityDeleteInfo',
    {
      data
    }
  )

/**
 * 活动成员excel导出
 */
export const activityMemberExportApi = (data: {
  forTemplate?: number
  teamRegion: string
}) => {
  const url = data.forTemplate
    ? `/api/teamManage/teamsExport?forTemplate=${data.forTemplate}&teamRegion=${data.teamRegion}`
    : `/api/teamManage/teamsExport?teamRegion=${data.teamRegion}`

  return http
    .request<Blob>('post', url, {
      responseType: 'blob'
    })
    .then(res => {
      downloadBlob(res, '列表.xls')
    })
}

export const teamPageListApi = (data: { teamRegion: string }) =>
  http.request<BaseResponse<BaseListResponse<any>>>(
    'post',
    '/api/teamManage/teamPageList',
    {
      data
    }
  )
