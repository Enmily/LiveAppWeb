import type { HandleTypeOption } from '@/views/user/list/types'
import { t } from '@/plugins/i18n'

export const HANDLE_TYPES: HandleTypeOption[] = [
  { label: '解封 UnBan', value: 1 },
  { label: '禁言 Mute', value: 2 },
  { label: '禁言一周 Mute for a week', value: 3 },
  { label: '永久禁言 Mute permanently', value: 4 },
  { label: 'A类封禁 Class A', value: 5 },
  { label: 'B类封禁 Class B', value: 9 },
  { label: '直播功能封禁 Ban the live function', value: 6 },
  { label: '注销账号恢复 Restore the cancelled account', value: 8 }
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
