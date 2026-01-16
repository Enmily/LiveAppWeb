import type {
  BaseResponse,
  GetRankInfoData,
  GetRankInfoReq
} from '@/types/grafana'
import { http } from '@/utils/http'

/** 获取榜单列表 */
export const getRankList = (data: GetRankInfoReq) =>
  http.request<BaseResponse<GetRankInfoData>>(
    'post',
    '/zhongben-admin/rank/getRankInfo',
    { data }
  )

/** 导出榜单数据 */
export const exportRankList = (data: GetRankInfoReq) =>
  http.request<Blob>('post', '/zhongben-admin/rank/exportXls', {
    data,
    responseType: 'blob'
  })

/** 获取APP榜单列表 */
export const getAPPRankList = (data: GetRankInfoReq) =>
  http.request<BaseResponse<GetRankInfoData>>(
    'post',
    '/zhongben-admin/rank/getRankInfoSameAsApp',
    { data }
  )

/** 导出APP榜单数据 */
export const exportAPPRankList = (data: GetRankInfoReq) =>
  http.request<Blob>('post', '/zhongben-admin/rank/exportXlsSameAsApp', {
    data,
    responseType: 'blob'
  })
