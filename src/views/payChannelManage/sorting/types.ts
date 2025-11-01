import type {
  PostPayChannelSortDoSortRequest,
  PostPayChannelSortSortListResponse
} from '@/api/payChannelSort'
export type PayChannelSortingRecord =
  Required<PostPayChannelSortSortListResponse>['result']['records'][number]
export type SortingList = PostPayChannelSortDoSortRequest['sortList']
// 排序项数据类型
export interface SortingItem {
  sort: number
  payChannelId?: number
}
