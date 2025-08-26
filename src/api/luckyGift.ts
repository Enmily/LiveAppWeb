import type {
  DownloadFileParams,
  FilterParams,
  GetGiftListParams
} from '@/types/luckyGiftList'
import type { FilterParams as GiftFilterParams } from '@/types/gift'
import type { LuckGiftConfigVo } from '@/types/luckyGiftConfigModal'
import { downloadBlob } from '@kiti/utils'
import { getList as getGiftListApi } from './gift'
import { http } from '@/utils/http'

type GiftListParams = FilterParams & PageRequestParams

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
      { data },
      { responseType: 'blob' }
    )
    .then((res: Blob) => {
      // 处理文件下载
      downloadBlob(res, '中奖记录列表.xls')
    })

export const getGiftList = (params: GetGiftListParams) =>
  getGiftListApi(params as GiftFilterParams)
