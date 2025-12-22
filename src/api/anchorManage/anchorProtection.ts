import type {
  AddProtectRankRequest,
  ProtectRankRow,
  QueryProtectRankListRequest
} from '@/views/anchorManage/anchorProtection/types'
import { downloadBlob } from '@kiti/utils'
import { getAreaCodeByCountryCode } from '@/utils/country'
import { getList } from './anchorList'
import { http } from '@/utils/http'

/** 保护区主播列表查询 */
export const queryProtectRankList = (data: QueryProtectRankListRequest) =>
  http.request<BaseListResult<ProtectRankRow>>(
    'post',
    '/kiti-wallet/api/admin/protectRank/queryPageList',
    { data }
  )

/** 删除保护区主播 */
export const removeProtectRank = (id: string) =>
  http.request<BaseResponse<void>>(
    'post',
    '/kiti-wallet/api/admin/protectRank/remove',
    { data: { id } }
  )

/** 添加保护区主播 */
export const addProtectRank = (data: AddProtectRankRequest) =>
  http.request<BaseResponse<void>>(
    'post',
    '/kiti-wallet/api/admin/protectRank/add',
    { data }
  )

/** 导出保护区主播列表 */
export const exportProtectRank = (data: QueryProtectRankListRequest) =>
  http
    .request<Blob>('post', '/kiti-wallet/api/admin/protectRank/export', {
      data: {
        ...data,
        pageNo: undefined,
        pageSize: undefined
      },
      responseType: 'blob'
    })
    .then(res => {
      // 处理文件下载
      downloadBlob(res, 'Anchor_Protection_List.xlsx')
    })

/** 短 ID 查询用户区域 */
export const searchAnchorRegion = (idNum: number) => {
  const params = { idNum, pageNo: 1, pageSize: 5 }

  return getList(params).then(res => {
    const records = res.result.records || []

    if (!records.length) {
      return Promise.reject()
    }

    if (records.length > 1) {
      return ''
    }
    const row = records[0]

    return getAreaCodeByCountryCode(row.shortCountryCode) || ''
  })
}
