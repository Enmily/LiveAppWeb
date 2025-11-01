export type IdType = number | string

export interface ChannelOption<TId extends IdType = number> {
  id: TId
  name: string
}

export interface ParamsWithChannels<TId extends IdType = number> {
  channelName?: TId | string
  subChannelName?: TId | string
  [key: string]: unknown
}

/**
 * Replace `channelName` and `subChannelName` ID values in params with their display names.
 */
export function replaceChannelIdsWithNames<
  TId extends IdType,
  TParams extends ParamsWithChannels<TId>
>(
  params: TParams,
  mainChannelList: ReadonlyArray<ChannelOption<TId>>,
  subChannelList: ReadonlyArray<ChannelOption<TId>>
): TParams {
  if (params.channelName !== undefined) {
    const id = params.channelName as TId
    const mainChannel = mainChannelList.find(item => item.id === id)

    if (mainChannel) {
      params.channelName = mainChannel.name
    }
  }

  if (params.subChannelName !== undefined) {
    const id = params.subChannelName as TId
    const subChannel = subChannelList.find(item => item.id === id)

    if (subChannel) {
      params.subChannelName = subChannel.name
    }
  }
  return params
}
