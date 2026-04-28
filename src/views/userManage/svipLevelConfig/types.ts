export type SvipLevel = 1 | 2 | 3 | 4 | 5 | 6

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
  thresholdAmount: number
  effectiveMonth: string
  viewMonth?: string
  isFallback?: boolean
  effectiveTimeDetail?: string
  operateTime?: string
  operatorName?: string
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
  thresholdAmount: number
  effectiveMonth: string
  effectiveTimeDetail?: string
  operatorName?: string
  updateTime?: string
}

export interface SvipLevelConfigUpsertItem {
  level: SvipLevel
  thresholdAmount: number
}

export interface SvipLevelConfigUpsertRequest {
  regionCode: string
  items: SvipLevelConfigUpsertItem[]
}
