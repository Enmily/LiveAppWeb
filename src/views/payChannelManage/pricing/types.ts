import type {
  PostPayChannelSetAddAndUpdateRequest,
  PostPayChannelSetDetailResponse,
  PostPayChannelSetPageResponse
} from '@/api/payChannelSet'
export type PayChannelPricingRecord =
  PostPayChannelSetPageResponse['result']['records'][number]
export type PackageDetails =
  | PostPayChannelSetDetailResponse['result']['activeList']
  | PostPayChannelSetDetailResponse['result']['approvingList']
// 表单数据类型
export type PackageFormData = PostPayChannelSetAddAndUpdateRequest
// 充值套餐数据类型

export type RechargePackage =
  PostPayChannelSetAddAndUpdateRequest['detailList'][number]

// 配置接口返回的最小类型定义
export interface PayChannelConfigResult {
  coinType?: { settingsPrize?: string; configValue?: string }
  whiteList?: { id?: string | number; rubric?: string; title?: string }
}

export interface PayChannelPricingSearchParams {
  mainChannelName?: string
  subChannel?: string
  country?: string[]
  currency?: string
  orderNumber?: string
  approvalStatus?: string
  onlineRegion?: string
  pageNo?: number
  pageSize?: number
}
