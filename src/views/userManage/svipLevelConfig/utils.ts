import { SVIP_LEVELS, type SvipLevel } from './types'
import type {
  SvipLevelConfigEditRow,
  SvipLevelConfigExactRecord,
  SvipLevelConfigRecord,
  SvipLevelConfigUpsertItem,
  SvipLevelConfigViewRecord
} from './types'

const DEFAULT_EMPTY_TEXT = '-'

const normalizeThresholdAmount = (value?: number | null) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : null

export const isValidDraftThreshold = (value?: number | null): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

const buildLevelRecordMap = <
  T extends { level: SvipLevel; thresholdAmount: number | null }
>(
  records: T[]
) => {
  const map = new Map<SvipLevel, T>()

  records.forEach(record => {
    map.set(record.level, record)
  })

  return map
}

export const formatThresholdAmount = (
  value?: number | null,
  emptyText = DEFAULT_EMPTY_TEXT
) =>
  value !== null && value !== undefined
    ? Number(value).toLocaleString()
    : emptyText

export const formatNextEffectiveTimeDetail = (effectiveMonth?: string) =>
  effectiveMonth ? `${effectiveMonth}-01 05:00:00` : DEFAULT_EMPTY_TEXT

export const getUniqueRegionCodes = (records: SvipLevelConfigRecord[]) => [
  ...new Set(
    records
      .map(record => record.regionCode)
      .filter((regionCode): regionCode is string => Boolean(regionCode))
  )
]

export const buildSvipLevelConfigViewRecords = ({
  pageRecords,
  nextMonthRecordsByRegion,
  nextEffectiveMonth
}: {
  pageRecords: SvipLevelConfigRecord[]
  nextMonthRecordsByRegion: Map<string, SvipLevelConfigExactRecord[]>
  nextEffectiveMonth: string
}): SvipLevelConfigViewRecord[] =>
  pageRecords.map(record => {
    const nextConfigMap = buildLevelRecordMap(
      nextMonthRecordsByRegion.get(record.regionCode) ?? []
    )
    const nextConfig = nextConfigMap.get(record.level)
    const currentThresholdAmount = normalizeThresholdAmount(
      record.thresholdAmount
    )
    const nextThresholdAmount = normalizeThresholdAmount(
      nextConfig?.thresholdAmount
    )

    return {
      rowKey: `${record.regionCode}-${record.level}`,
      regionCode: record.regionCode,
      level: record.level,
      currentThresholdAmount,
      nextThresholdAmount: nextThresholdAmount ?? currentThresholdAmount,
      nextEffectiveTimeDetail:
        formatNextEffectiveTimeDetail(nextEffectiveMonth),
      displayOperateTime:
        nextThresholdAmount !== null
          ? (nextConfig?.updateTime ?? record.operateTime)
          : record.operateTime,
      displayOperatorName:
        nextThresholdAmount !== null
          ? (nextConfig?.operatorName ?? record.operatorName)
          : record.operatorName
    }
  })

export const createEmptyEditRows = (): SvipLevelConfigEditRow[] =>
  SVIP_LEVELS.map(level => ({
    level,
    currentThresholdAmount: null,
    nextConfigThresholdAmount: null,
    draftThresholdAmount: null
  }))

export const buildSvipLevelConfigEditRows = ({
  currentRecords,
  nextMonthRecords
}: {
  currentRecords: SvipLevelConfigRecord[]
  nextMonthRecords: SvipLevelConfigExactRecord[]
}): SvipLevelConfigEditRow[] => {
  const currentMap = buildLevelRecordMap(currentRecords)
  const nextMonthMap = buildLevelRecordMap(nextMonthRecords)

  return SVIP_LEVELS.map(level => {
    const currentThresholdAmount = normalizeThresholdAmount(
      currentMap.get(level)?.thresholdAmount
    )
    const nextConfigThresholdAmount = normalizeThresholdAmount(
      nextMonthMap.get(level)?.thresholdAmount
    )

    return {
      level,
      currentThresholdAmount,
      nextConfigThresholdAmount,
      draftThresholdAmount:
        nextConfigThresholdAmount !== null
          ? nextConfigThresholdAmount
          : currentThresholdAmount
    }
  })
}

export const findMissingThresholdLevels = (rows: SvipLevelConfigEditRow[]) =>
  rows
    .filter(row => !isValidDraftThreshold(row.draftThresholdAmount))
    .map(row => row.level)

export const findInvalidThresholdLevels = (rows: SvipLevelConfigEditRow[]) => {
  const invalidLevels = new Set<SvipLevel>()

  for (let index = 0; index < rows.length - 1; index += 1) {
    const currentValue = rows[index].draftThresholdAmount
    const nextValue = rows[index + 1].draftThresholdAmount

    if (
      isValidDraftThreshold(currentValue) &&
      isValidDraftThreshold(nextValue) &&
      nextValue < currentValue
    ) {
      invalidLevels.add(rows[index].level)
      invalidLevels.add(rows[index + 1].level)
    }
  }

  return invalidLevels
}

export const buildSvipLevelConfigUpsertItems = (
  rows: SvipLevelConfigEditRow[]
): SvipLevelConfigUpsertItem[] =>
  rows.map(row => ({
    level: row.level,
    thresholdAmount: Number(row.draftThresholdAmount)
  }))
