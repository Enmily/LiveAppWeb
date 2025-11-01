import { postPayChannelList } from '@/api/payChannel'
import { ref } from 'vue'

import { t } from '@/plugins/i18n'

// 渠道类型定义
export interface Channel<T = number> {
  id: T
  name: string
  subPayChannelList: Array<{ id: T; name: string }>
}

// 使用渠道列表的 composable
export function useChannelList<T extends number | string = number>(
  useStringId: boolean = false
) {
  // 大渠道列表数据
  const mainChannelList = ref<Channel<T>[]>([])
  // 子渠道列表数据
  const subChannelList = ref<Array<{ id: T; name: string }>>([])

  // 获取大渠道列表
  const fetchMainChannelList = async (country: string) => {
    try {
      const res = await postPayChannelList({
        country: country
      })

      if (Number(res.resultCode) === 1) {
        mainChannelList.value = res.result.map(item => ({
          id: (useStringId ? item.id?.toString() : item.id) as T,
          name: item.name,
          subPayChannelList: item.subPayChannelList.map(subItem => ({
            id: (useStringId ? subItem.id?.toString() : subItem.id) as T,
            name: subItem.name
          }))
        }))
      }
    } catch (error) {
      console.error(
        t('payChannelManage.list.message.fetchMainChannelError'),
        error
      )
    }
  }

  // 获取子渠道列表
  const fetchSubChannelList = async (majorChannelId: T) => {
    try {
      const majorChannel = mainChannelList.value.find(
        item => item.id === majorChannelId
      )

      if (majorChannel) {
        subChannelList.value = majorChannel.subPayChannelList || []
      } else {
        subChannelList.value = []
      }
    } catch (error) {
      console.error(
        t('payChannelManage.pricing.message.fetchSubChannelError'),
        error
      )
    }
  }

  // 监听大渠道选择变化
  const onMainChannelChange = (value: T | undefined) => {
    if (value !== undefined) {
      subChannelList.value =
        mainChannelList.value.find(item => item.id === value)
          ?.subPayChannelList || []
    } else {
      // 如果清空大渠道，也清空子渠道列表
      subChannelList.value = []
    }
  }

  return {
    mainChannelList,
    subChannelList,
    fetchMainChannelList,
    fetchSubChannelList,
    onMainChannelChange
  }
}

// 兼容性别名
export const useChannelListString = () => useChannelList<string>(true)
