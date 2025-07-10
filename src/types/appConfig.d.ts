/** AppConfig 过滤参数 */
export interface FilterParams {
  configName: string
  configDesc: string
  configValue: string
  // configValueTr: string
  // configValueAr: string
}

/** AppConfig 表单数据 */
export interface AppConfigData {
  id: string
  /** 配置名 */
  configName: string
  /** 描述 */
  configDesc?: string
  /** 值 */
  configValue?: string
  // configValueTr: string
  // configValueAr: string
  /** app 类型 */
  configType: 1
  /** 状态，0-删除，1-更新 */
  status: 0 | 1
}

/** AppConfig 表格项 */
export interface AppConfigRow {
  id: string
  /** 配置名 */
  configName: string
  /** 描述 */
  description?: string
  /** 值 */
  value: string | number | boolean
  /** app 类型 */
  configType: 1
  multiLang: number
  /** 状态，0-删除，1-更新 */
  status: 0 | 1
  updateTime: number
}
