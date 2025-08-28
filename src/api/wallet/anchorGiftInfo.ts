import type {
  AnchorGiftInfoListItem,
  AnchorGiftInfoListParams
} from '@/views/wallet/rechargeAndCoin/anchorGiftInfoList/types'
import { http } from '@/utils/http'

/** 获取列表 */
export const getAnchorGiftInfoList = (data: AnchorGiftInfoListParams) =>
  http.request<BaseResponse<BaseListResult<AnchorGiftInfoListItem>>>(
    'post',
    '/kiti-wallet/api/admin/operation/points/getPointsDaily/total/page',
    {
      data
    }
  )
