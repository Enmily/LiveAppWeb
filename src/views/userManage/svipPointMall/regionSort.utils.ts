import type {
  MallItemRegionBoardItem,
  MallItemRegionLayoutRequest
} from './regionSort.types'

const normalizePinnedPosition = (items: MallItemRegionBoardItem[]) => {
  const next = [...items]
  const pinnedIndex = next.findIndex(item => item.isPinned)

  if (pinnedIndex > 0) {
    const [pinnedItem] = next.splice(pinnedIndex, 1)

    next.unshift(pinnedItem)
  }

  return next.map((item, index) => ({
    ...item,
    sortOrder: index + 1
  }))
}

export const cloneBoardItems = (items: MallItemRegionBoardItem[] = []) =>
  items.map(item => ({ ...item }))

export const normalizeBoardForDirtyCheck = (items: MallItemRegionBoardItem[]) =>
  normalizePinnedPosition(items).map((item, index) => ({
    itemId: item.itemId,
    status: item.status,
    isPinned: item.isPinned,
    position: index + 1
  }))

export const reorderBoard = (
  items: MallItemRegionBoardItem[],
  oldIndex: number,
  newIndex: number
) => {
  if (
    oldIndex < 0 ||
    newIndex < 0 ||
    oldIndex >= items.length ||
    newIndex >= items.length ||
    oldIndex === newIndex
  ) {
    return normalizePinnedPosition(items)
  }

  const next = [...items]
  const [moved] = next.splice(oldIndex, 1)

  next.splice(newIndex, 0, moved)
  return normalizePinnedPosition(next)
}

export const updateBoardItemStatus = (
  items: MallItemRegionBoardItem[],
  itemId: number,
  status: number
) =>
  normalizePinnedPosition(
    items.map(item => (item.itemId === itemId ? { ...item, status } : item))
  )

export const updateBoardItemPinned = (
  items: MallItemRegionBoardItem[],
  itemId: number,
  isPinned: boolean
) =>
  normalizePinnedPosition(
    items.map(item => ({
      ...item,
      isPinned:
        item.itemId === itemId ? isPinned : isPinned ? false : item.isPinned
    }))
  )

export const hasRegionBoardChanged = (
  currentItems: MallItemRegionBoardItem[],
  originalItems: MallItemRegionBoardItem[]
) =>
  JSON.stringify(normalizeBoardForDirtyCheck(currentItems)) !==
  JSON.stringify(normalizeBoardForDirtyCheck(originalItems))

export const buildRegionLayoutPayload = (
  regionCode: string,
  items: MallItemRegionBoardItem[]
): MallItemRegionLayoutRequest => ({
  regionCode,
  // 后端按 items 数组顺序重新分配 sort_order（nextSort++），所以这里只需保证置顶在首位即可，
  // 不再上送前端计算的 sortOrder
  items: normalizePinnedPosition(items).map(item => ({
    itemId: item.itemId,
    status: item.status,
    isPinned: item.isPinned
  }))
})
