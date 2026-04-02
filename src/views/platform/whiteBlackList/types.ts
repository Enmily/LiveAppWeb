import type { ConfigStatus } from '@/constants/common'

// 名单类型枚举
export enum ListCategoryEnum {
  /** 白名单 */
  WHITELIST = 'WHITELIST',
  /** 黑名单 */
  BLACKLIST = 'BLACKLIST'
}

// 业务类型枚举
export enum AttributeTypeEnum {
  /** 身份证号 */
  ID_NUM_ACCOUNT = 'ID_NUM_ACCOUNT',
  /** 用户ID */
  USER_ID_ACCOUNT = 'USER_ID_ACCOUNT',
  /** IP */
  IP = 'IP',
  /** 设备ID */
  DEVICE_ID = 'DEVICE_ID',
  /** 其他 */
  OTHER_ID = 'OTHER_ID'
}

/**
 * 名单类型
 */
export type ListCategory = ListCategoryEnum

/**
 * 属性类型
 */
export type AttributeType = AttributeTypeEnum

/**
 * 业务配置搜索参数
 */
export interface BusinessConfigSearchParams {
  /* 业务大组名称 */
  businessGroup?: string
  /* 业务名称（唯一标识） */
  businessName?: string
  /* 名单类型 */
  listCategory?: ListCategory | undefined
  /* 属性类型 */
  attributeType?: AttributeType | undefined
  /* 配置值 */
  configValue?: string
  /* 分页页码 */
  pageNo?: number
  /* 分页每页大小 */
  pageSize?: number
}

/**
 * 业务配置记录
 */
export interface BusinessConfigRecord {
  /* 记录ID */
  id?: string
  /* 业务大组名称 */
  businessGroup: string
  /* 业务名称（唯一标识） */
  businessName: string
  /* 名单类型 */
  listCategory: ListCategory
  /* 业务描述 */
  businessDescription: string
  /* 属性类型 */
  attributeType: AttributeType
  /* 创建时间 */
  createTime?: string
  /* 更新时间 */
  updateTime?: string
  /* 创建人 */
  createBy?: string
  /* 更新人 */
  updateBy?: string
}

/**
 * 特定配置记录
 */
export interface SpecificConfigRecord extends BusinessConfigRecord {
  /* 配置值 */
  configValue: string
  /* 是否启用 */
  isActive: ConfigStatus
  /* 更新人 */
  updateBy?: string
}
