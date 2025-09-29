import type {
  OperationManageActionParams,
  OperationManageItem,
  OperationManageParams
} from '@/views/game/operationManage/types'
import { http } from '@/utils/http'

/**
 * 运营查询用户游戏币记录
 */
export const getOperationManageList = (data: OperationManageParams) =>
  http.request<BaseResponse<BaseListResponse<OperationManageItem>>>(
    'post',
    'kiti-wallet/api/admin/gameCoin/record/operationUserList',
    {
      data
    }
  )

/**
 * 运营解锁用户游戏币
 */
export const unlockUserGameCoin = (data: OperationManageActionParams) =>
  http.request<BaseResponse>(
    'post',
    'kiti-wallet/api/admin/gameCoin/record/unlock',
    {
      data
    }
  )
