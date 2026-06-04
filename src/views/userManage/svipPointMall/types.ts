/** 商品类型 */
export enum MallProductTypeEnum {
  /** 装扮 */
  DRESS_UP = 0,
  /** 其他 */
  OTHER = 1
}

/** 发放方式 */
export enum MallIssueTypeEnum {
  /** 自动发放 */
  AUTO = 0,
  /** 人工发放 */
  MANUAL = 1
}

/** 有效期类型 */
export enum MallValidityTypeEnum {
  /** 永久 */
  PERMANENT = 0,
  /** 限时 */
  LIMITED = 1
}

/** 库存配置 */
export enum MallStockConfigTypeEnum {
  /** 不限 */
  UNLIMITED = 0,
  /** 每月限量 */
  MONTHLY = 1
}

/** 单人限购 */
export enum MallUserLimitTypeEnum {
  /** 不限 */
  UNLIMITED = 0,
  /** 每月限购 */
  MONTHLY = 1
}

/**
 * 商品限定等级 `minLevel`（与后端 `SvipMallItem.minLevel`、兑换校验一致）。
 * - `UNLIMITED`：不限（后端 `null`/`0` 时不做等级校验）
 * - `SVIP`…`SVIP5`：要求 `user.vipLevel >= minLevel`；运营口径下「SVIP」为第 0 档、`SVIP1` 为第 1 档，依次类推，对应接口值为 1、2…
 */
export enum MallItemMinLevelEnum {
  UNLIMITED = 0,
  SVIP = 1,
  SVIP1 = 2,
  SVIP2 = 3,
  SVIP3 = 4,
  SVIP4 = 5,
  SVIP5 = 6
}

/**
 * 权益模板编码（与后端 SvipRewardTemplateEnum 对齐）
 *  - DRESS_DELIVERY        装扮发放（自动履约）
 *  - HIDE_HOME_PAGE_POINTS 清空主页积分类（自动履约）
 *  - MANUAL_DELIVERY       手动下发（人工履约）
 */
export enum MallRewardTemplateEnum {
  DRESS_DELIVERY = 'DRESS_DELIVERY',
  HIDE_HOME_PAGE_POINTS = 'HIDE_HOME_PAGE_POINTS',
  MANUAL_DELIVERY = 'MANUAL_DELIVERY'
}

export type I18nMap = Record<string, string>

/** ZIP 解析接口返回的 resourceMap（多语言封面 / 详情图 URL） */
export interface SvipMallItemParsedResourceMap {
  coverUrlI18n: I18nMap
  detailUrlI18n: I18nMap
}

/** `/mall-item/parseZipResource` 成功时的 result 结构 */
export interface SvipMallItemParseZipResult {
  parseType: 'svipMallItem'
  resourceMap: SvipMallItemParsedResourceMap
}

export interface MallItemSearchParams {
  id?: string
  name?: string
  type?: MallProductTypeEnum
  regionCodes?: string[]
}

export interface MallItemPageRequest {
  id?: number
  name?: string
  type?: MallProductTypeEnum
  regionCodes?: string[]
}

export interface MallItemDressResource {
  dressType?: number
  dressImgI18n?: I18nMap
  dressImgBigI18n?: I18nMap
  dressEffectsI18n?: I18nMap
  dressEffectsRightI18n?: I18nMap
  dressEffectsMp4I18n?: I18nMap
}

/**
 * 商品「响应体」字段集合（GET 列表 / 详情接口的 record）。
 * issueType / rewardCode / soldCountTotal / createTime / updateTime / dressResource 均为后端派生字段，
 * 前端只读、不在「新增/编辑」请求里上送。
 */
export interface MallItemRecord {
  id?: number
  type: MallProductTypeEnum
  /** 后端按 rewardTemplateCode 派生，仅作回显，不可由前端写入 */
  issueType?: MallIssueTypeEnum
  rewardTemplateCode?: MallRewardTemplateEnum | string
  rewardCode?: string
  nameI18n?: I18nMap
  descI18n?: I18nMap
  exchangeGuideI18n?: I18nMap
  price: number
  coverUrlI18n?: I18nMap
  detailUrlI18n?: I18nMap
  dressResource?: MallItemDressResource
  refAssetId?: number
  validityType: MallValidityTypeEnum
  validityDays?: number
  stockConfigType: MallStockConfigTypeEnum
  stockLimitPerMonth?: number
  currentStock?: number
  userLimitType: MallUserLimitTypeEnum
  userLimitPerMonth?: number
  minLevel?: MallItemMinLevelEnum | number
  regionCodes?: string[]
  configuredRegionCount?: number
  onShelfRegionCount?: number
  soldCountTotal?: number
  createTime?: string
  updateTime?: string
}

/**
 * 「新增/编辑商品」请求体。
 * 与 MallItemRecord 共用业务字段，但显式排除「响应派生字段」与「自增/审计字段」，
 * 并把 rewardTemplateCode 收紧成必填（前端表单已强制必选）。
 */
export type MallItemAddOrUpdateRequest = Omit<
  MallItemRecord,
  | 'issueType'
  | 'rewardCode'
  | 'rewardTemplateCode'
  | 'currentStock'
  | 'soldCountTotal'
  | 'dressResource'
  | 'createTime'
  | 'updateTime'
> & {
  rewardTemplateCode: MallRewardTemplateEnum | string
}
