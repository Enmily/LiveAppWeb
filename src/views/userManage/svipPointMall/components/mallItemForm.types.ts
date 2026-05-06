import type { I18nMap, MallRewardTemplateEnum } from '../types'
import {
  MallItemMinLevelEnum,
  MallProductTypeEnum,
  MallStockConfigTypeEnum,
  MallUserLimitTypeEnum,
  MallValidityTypeEnum
} from '../types'
import { getDefaultRewardTemplate } from '../pageConfig'

/** 多语言子弹窗作用域：name / desc / guide */
export type I18nField = 'name' | 'desc' | 'guide'

/**
 * 商品编辑表单的统一表单状态。
 * 为了让 EditModal 和三个子组件共享类型，单独抽到本文件。
 *
 * 注：「上架状态」已退役主表 status 字段，按 region 维度由「区域排序」页独立维护，
 * 新建商品时所有勾选的 region 默认为上架，所以表单不再保留 status。
 */
export interface MallItemForm {
  type: MallProductTypeEnum
  /**
   * 必填。由运营按 type 显式选择，不允许后端从 type/issueType 兜底推断。
   */
  rewardTemplateCode?: MallRewardTemplateEnum | string
  name: string
  nameI18n: I18nMap
  price?: number
  refAssetId?: number
  coverUrlI18n: I18nMap | null
  detailUrlI18n: I18nMap | null
  desc: string
  descI18n: I18nMap
  exchangeGuide: string
  exchangeGuideI18n: I18nMap
  validityType: MallValidityTypeEnum
  validityDays?: number
  stockConfigType: MallStockConfigTypeEnum
  stockLimitPerMonth?: number
  userLimitType: MallUserLimitTypeEnum
  userLimitPerMonth?: number
  minLevel: MallItemMinLevelEnum
  regionCodes: string[]
}

/** 新建表单的初始值；装扮类型默认锁定 DRESS_DELIVERY，OTHER 强制空值让运营手选 */
export const defaultMallItemForm = (): MallItemForm => ({
  type: MallProductTypeEnum.DRESS_UP,
  rewardTemplateCode: getDefaultRewardTemplate(MallProductTypeEnum.DRESS_UP),
  name: '',
  nameI18n: {},
  price: void 0,
  refAssetId: void 0,
  coverUrlI18n: null,
  detailUrlI18n: null,
  desc: '',
  descI18n: {},
  exchangeGuide: '',
  exchangeGuideI18n: {},
  validityType: MallValidityTypeEnum.PERMANENT,
  validityDays: void 0,
  stockConfigType: MallStockConfigTypeEnum.UNLIMITED,
  stockLimitPerMonth: void 0,
  userLimitType: MallUserLimitTypeEnum.UNLIMITED,
  userLimitPerMonth: void 0,
  minLevel: MallItemMinLevelEnum.UNLIMITED,
  regionCodes: []
})
