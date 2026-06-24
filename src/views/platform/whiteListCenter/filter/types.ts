/** 条件关系 */
export enum FilterConditionRelation {
  /** 全部条件满足 */
  ALL = 'ALL',
  /** 任一条件满足 */
  ANY = 'ANY'
}

/** 刷新模式 */
export enum FilterRefreshMode {
  /** 每日 */
  DAILY = 'DAILY',
  /** 每月 */
  MONTHLY = 'MONTHLY'
}

/** 过滤器状态 */
export enum FilterStatus {
  /** 启用 */
  ENABLE = 'ENABLE',
  /** 停用 */
  DISABLE = 'DISABLE'
}

/** 规则字段字典项 */
export interface RuleFieldDict {
  /** 字段编码 */
  fieldCode: string
  /** 字段展示名 */
  fieldName: string
  /** DIRECT=直接查主表；PERIOD_AGG=时间段聚合 */
  conditionType: 'DIRECT' | 'PERIOD_AGG'
  /** NUMBER / DECIMAL 等 */
  valueType: string
  /** 支持的操作符 */
  operators: string[]
  /** 是否需要时间范围 */
  timeRangeRequired: boolean
  /** 时间范围选项 */
  timeRangeOptions?: string[]
}

/** 条件时间范围 */
export interface FilterConditionTimeRange {
  type: string
  startDs?: number
  endDs?: number
}

/** 单条过滤条件 */
export interface FilterCondition {
  field: string
  operator: string
  value: number | string
  timeRange?: FilterConditionTimeRange
}

/** 条件 JSON */
export interface FilterConditionJson {
  relation: FilterConditionRelation
  conditions: FilterCondition[]
}

/** 列表搜索参数 */
export interface FilterSearchParams {
  filterId?: number | string
  filterName?: string
  pageNo?: number
  pageSize?: number
}

/** 过滤器记录 */
export interface FilterRecord {
  filterId: number
  filterName: string
  platform?: string
  countryCode?: string
  conditionRelation: FilterConditionRelation
  conditionJson: FilterConditionJson
  refreshMode: FilterRefreshMode
  status: FilterStatus
  operator?: string
  createTime?: string
  updateTime?: string
}

/** 新建过滤器 */
export interface FilterCreatePayload {
  filterName: string
  platform?: string
  countryCode?: string
  conditionRelation: FilterConditionRelation
  conditionJson: FilterConditionJson
  refreshMode: FilterRefreshMode
  status: FilterStatus
  operator: string
}

/** 编辑过滤器 */
export interface FilterUpdatePayload extends FilterCreatePayload {
  filterId: number
}

/** 启停过滤器 */
export interface FilterStatusUpdatePayload {
  filterId: number
  status: FilterStatus
  operator: string
}
