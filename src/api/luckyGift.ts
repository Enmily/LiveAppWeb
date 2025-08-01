import type {
  DownloadFileParams,
  FilterParams,
  GetGiftListParams
} from '@/types/luckyGiftList'
import type { LuckGiftConfigVo } from '@/types/luckyGiftConfigModal'
import { downloadBlob } from '@/utils/common'
import { http } from '@/utils/http'

interface GiftListParams extends FilterParams {
  pageNo: number
  pageSize: number
}

export const getList = (data: GiftListParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'post',
    '/zhongben-admin/gift/luckGift/winPageList',
    {
      data
    }
  )

export const edit = (data: LuckGiftConfigVo) =>
  http.request<BaseAddOrEditResult>(
    'post',
    '/zhongben-admin/gift/gift/luckGift/edit',
    {
      data
    }
  )

export const downloadFile = (data: DownloadFileParams) =>
  http
    .request(
      'post',
      'zhongben-admin/gift/luckGift/winPageList/exportXls',
      {
        data
      },
      { responseType: 'blob' }
    )
    .then(res => {
      // 处理文件下载
      downloadBlob(res as Blob, '中奖记录列表.xls')
    })

export const getGiftList = (data: GetGiftListParams) =>
  http.request<ApiBaseResponse<BaseListResponse>>(
    'get',
    '/zhongben-admin/gift/gift/list',
    {
      params: data
    }
  )
