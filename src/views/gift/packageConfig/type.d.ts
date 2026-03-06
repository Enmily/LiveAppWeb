import type { GiftPackageStatus, GiftPackageType } from './config'

export interface ILocale {
  en: string
  ar: string
  cn: string
  tr: string
  ru: string
  [key: string]: string
}

/**
 * 礼物套餐配置接口
 */
export interface GiftPackageConfig {
  /**
   * 配置ID
   */
  id?: number

  /**
   * 礼物ID
   */
  giftId?: string

  /**
   * 礼物类型 1免费 2付费
   */
  type?: GiftPackageType

  /**
   * 礼物名称JSON字符串
   */
  name?: ILocale

  /**
   * 描述JSON字符串
   */
  description?: ILocale

  /**
   * 图标地址
   */
  icon?: string

  /**
   * 动效低配地址
   */
  dynamicLowUrl?: string

  /**
   * 动效中配地址
   */
  dynamicMidUrl?: string

  /**
   * 动效高配地址
   */
  dynamicHighUrl?: string

  /**
   * 币种类型 1金币
   */
  currencyType?: number

  /**
   * 金币价值
   */
  coinValue?: number

  /**
   * 积分价值
   */
  scoreValue?: number

  /**
   * 状态 1启用 0禁用
   */
  status?: GiftPackageStatus

  /**
   * 备注
   */
  remark?: string
}

export interface FilterParams {
  id?: number
  type?: string
  status?: number
  pageNo?: number
  pageSize?: number
}

export interface UploadZipResult {
  parseType: null
  resourceMap: {
    low_effect: string
    icon: string
    mid_effect: string
    high_effect: string
  }
}
