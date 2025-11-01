import type { PostPayChannelPageResponse } from '@/api/payChannel'
import type { PostPayChannelSubListResponse } from '@/api/payChannelSub'

export type TPayChannelRecord =
  Required<PostPayChannelPageResponse>['result']['records'][number]
export type SubChannelData =
  Required<PostPayChannelSubListResponse>['result'][number]

export interface FormData {
  channelId: string
  appId: string
  channelName: string
  channelImage: string
  displayCountries: string[]
  clientVersionRestrictions: Array<{
    version: string
    operator: string
  }>
  channelStatus?: string
  channelPlatform?: string
  notes?: string
}

// 子渠道数据类型
// export interface SubChannelData {
//   id: number
//   subChannelName: string
//   onlineCountry: string
//   code: string
//   previewUrl: string
// }

// 渠道数据类型
export interface ChannelData {
  channelId: string
  channelName: string
  appId?: string
  status?: number
  platform?: number
}
