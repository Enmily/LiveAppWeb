import type { HandleTypeOption } from '@/views/user/list/types'
import { t } from '@/plugins/i18n'

export const HANDLE_TYPES: HandleTypeOption[] = [
  { label: t('userList.handleType.unBan'), value: 1 },
  { label: t('userList.handleType.mute'), value: 2 },
  { label: t('userList.handleType.muteForWeek'), value: 3 },
  { label: t('userList.handleType.mutePermanently'), value: 4 },
  { label: t('userList.handleType.classABan'), value: 5 },
  { label: t('userList.handleType.classBBan'), value: 9 },
  { label: t('userList.handleType.banLiveFunction'), value: 6 },
  { label: t('userList.handleType.restoreAccount'), value: 8 },
  { label: t('userList.handleType.clearNickname'), value: 10 }
]

export const STATUS_TYPE_MAP = {
  0: 'success',
  1: 'danger',
  2: 'warning'
}

export const STATUS_FILTER_MAP = {
  0: t('status.normal'),
  1: t('status.freeze'),
  2: t('status.logout')
} as const

export const PLATFORM_MAP = {
  1: t('userList.platform.android'),
  2: t('userList.platform.ios')
} as const
