import type { DressTypeEnum, I18nFormData } from '../list/types'
import type { GiftPackageType } from '@/views/gift/packageConfig/config'

export enum TypeEnum {
  /** 装扮 */
  DRESSUP = 1,
  /** 礼物 */
  GIFT = 2
}

export enum EffectiveTypeEnum {
  /** 永久 */
  PERMANENT = 1,
  /** 期限 */
  DURATION = 2
}

export enum TargetTypeEnum {
  /** idNum */
  IDNUM = 1
}

// 礼物类型：对齐礼物业务类型（普通/幸运/专属）
export enum GiftTypeEnum {
  /** 普通礼物 */
  NORMAL = 0,
  /** 幸运礼物 */
  LUCKY = 1,
  /** 专属礼物 */
  EXCLUSIVE = 4
}

export enum StatusEnum {
  /** 已发放 */
  GRANTED = 1,
  /** 已收回 */
  REVOKED = 2
}

export type ItemTypeEnum<T extends TypeEnum> = T extends TypeEnum.DRESSUP
  ? DressTypeEnum
  : GiftPackageType

export interface DistributionSearchParams<T extends TypeEnum> {
  req: {
    /** 物品大类 装扮或礼物 */
    type?: T
    /** 物品细类 如装扮下的头像框 */
    itemType?: ItemTypeEnum<T>
    /** 物品ID */
    itemId?: number
    /** 物品名称 */
    itemName?: string
    /** 适用对象 */
    target?: string
    /** 创建时间范围 */
    createTimeRange?: string[]
    /** 创建时间起始 */
    createTimeBegin?: string
    /** 创建时间结束 */
    createTimeEnd?: string
  }
}

export type DistributionListParams<T extends TypeEnum> =
  DistributionSearchParams<T> & PageRequestParams

export interface DistributionItem<T extends TypeEnum> {
  /** 发放ID */
  id: string
  /** 物品大类: 1装扮 2礼物 */
  type: T
  /** 物品细类 (如装扮下面的头像框) */
  itemType: ItemTypeEnum<T>
  /** 物品id */
  itemId: number
  /** 物品名称 */
  itemName: string
  /** 物品内容 */
  itemContent: string
  /** 生效类型: 1永久, 2期限 */
  effectiveType: EffectiveTypeEnum
  /** 生效天数 */
  effectiveDays: number
  /** 物品发放数量 */
  itemNum: number
  /** 发放目标类型: 1为idNum */
  targetType: TargetTypeEnum
  /** 发放目标, 目前为用户idNum */
  target: string
  /** 发放批次 */
  distributionBatch: string
  /** 状态 */
  status: StatusEnum
  /** 创建人 */
  createBy: string
  /** 创建时间 */
  createTime: string
  /** 修改人 */
  updateBy: string
  /** 修改时间 */
  updateTime: string
}

// 使用联合类型和类型守卫实现根据 type 值自动推导 itemType 类型
export type DistributionAddItem =
  | {
      type: TypeEnum.DRESSUP
      itemType: DressTypeEnum
      itemId: number
      itemName: string
      itemContent: string
      effectiveType: EffectiveTypeEnum
      effectiveDays: number
      /** 物品发放数量 */
      itemNum: number
    }
  | {
      type: TypeEnum.GIFT
      itemType: GiftPackageType
      itemId: number
      itemName: string
      itemContent: string
      effectiveType: EffectiveTypeEnum
      effectiveDays: number
      /** 物品发放数量 */
      itemNum: number
    }

export interface DistributionAddBody {
  items: DistributionAddItem[]
  targetType: TargetTypeEnum
  targets: string[]
  /** 系统消息 */
  addSystemMessageI18n?: I18nFormData
}

export enum ListCategoryEnum {
  WHITELIST = 'WHITELIST',
  BLACKLIST = 'BLACKLIST'
}

export interface BusinessListItem {
  active: boolean
  /** 业务大组 */
  businessGroup: string
  /** 业务名称 */
  businessName: string
  /** 业务id */
  id: string
  /** 名单类型 */
  listCategory: ListCategoryEnum
}

export interface BusinessListUserItem {
  id: string
  /** 业务下类型 */
  attributeType: string
  /** 业务大组 */
  businessGroup: string
  /** 业务名称 */
  businessName: string
  /** 配置项值 */
  configValue: string
}
