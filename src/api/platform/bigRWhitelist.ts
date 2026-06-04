import { http } from '@/utils/http'
import type {
  BigRWhitelistAddPayload,
  BigRWhitelistRecord
} from '@/views/platform/bigRWhitelist/types'

/** 白名单列表（非分页，返回数组） */
export const getBigRWhitelistList = () =>
  http.request<BaseResponse<BigRWhitelistRecord[]>>(
    'get',
    '/api/big-r-recharge-benefit/whitelist/list'
  )

/** 按 idNum 手动加入白名单 */
export const addBigRWhitelist = (data: BigRWhitelistAddPayload) =>
  http.request<BaseResponse<boolean>>(
    'post',
    '/api/big-r-recharge-benefit/whitelist/add',
    { data }
  )
