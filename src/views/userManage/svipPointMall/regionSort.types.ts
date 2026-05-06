import type { I18nMap, MallItemDressResource } from './types'

export interface MallItemRegionBoardRequest {
  regionCode: string
}

export interface MallItemRegionLayoutItem {
  itemId: number
  status: number
  isPinned: boolean
}

export interface MallItemRegionLayoutRequest {
  regionCode: string
  items: MallItemRegionLayoutItem[]
}

export interface MallItemRegionBoardItem {
  itemId: number
  type?: number
  refAssetId?: number
  nameI18n?: I18nMap
  price?: number
  coverUrlI18n?: I18nMap
  dressResource?: MallItemDressResource
  status: number
  sortOrder: number
  isPinned: boolean
}

export interface MallItemRegionBoard {
  regionCode: string
  totalItemCount?: number
  onShelfItemCount?: number
  pinnedItemId?: number
  operatorName?: string
  updateTime?: string
  items: MallItemRegionBoardItem[]
}

export interface RegionSortFocusRequest {
  preferredRegionCode?: string
  itemId?: number
  nonce: number
}
