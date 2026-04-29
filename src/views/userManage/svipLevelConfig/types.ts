export type SvipLevel = 1 | 2 | 3 | 4 | 5 | 6

export const SVIP_LEVELS: SvipLevel[] = [1, 2, 3, 4, 5, 6]

export interface SvipLevelConfigSearchParams {
  regionCode?: string
  level?: SvipLevel
  operatorName?: string
}

export interface SvipLevelConfigPageRequest
  extends SvipLevelConfigSearchParams {
  current?: number
  size?: number
  effectiveMonth?: string
}

export interface SvipLevelConfigRecord {
  id?: number
  sortOrder?: number
  regionCode: string
  sourceRegionCode?: string
  level: SvipLevel
  thresholdAmount: number | null
  effectiveMonth: string
  viewMonth?: string
  isFallback?: boolean
  effectiveTimeDetail?: string
  operateTime?: string
  operatorName?: string
}

export interface SvipLevelConfigViewRecord {
  rowKey: string
  regionCode: string
  level: SvipLevel
  currentThresholdAmount: number | null
  nextThresholdAmount: number | null
  nextEffectiveTimeDetail?: string
  displayOperateTime?: string
  displayOperatorName?: string
}

export interface SvipLevelConfigExactListRequest {
  regionCode: string
  effectiveMonth: string
  fallback?: boolean
}

export interface SvipLevelConfigExactRecord {
  id?: number
  regionCode: string
  level: SvipLevel
  thresholdAmount: number | null
  effectiveMonth: string
  effectiveTimeDetail?: string
  operatorName?: string
  updateTime?: string
}

export interface SvipLevelConfigEditRow {
  level: SvipLevel
  currentThresholdAmount: number | null
  nextConfigThresholdAmount: number | null
  draftThresholdAmount: number | null
}

export interface SvipLevelConfigUpsertItem {
  level: SvipLevel
  thresholdAmount: number
}

export interface SvipLevelConfigUpsertRequest {
  regionCode: string
  items: SvipLevelConfigUpsertItem[]
}
