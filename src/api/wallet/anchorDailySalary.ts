import type {
  AnchorDailySalaryListItem,
  AnchorDailySalaryListParams
} from '@/views/wallet/rechargeAndCoin/anchorDailySalaryList/types'
import { http } from '@/utils/http'

export const getAnchorDailySalaryList = (data: AnchorDailySalaryListParams) =>
  http.request<ApiBaseResponse<BaseListResponse<AnchorDailySalaryListItem>>>(
    'post',
    '/kiti-wallet/api/admin/operation/points/getPointsDaily/level/page',
    {
      data
    }
  )
