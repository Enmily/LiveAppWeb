import { t } from '@/plugins/i18n'

// 性别枚举
export enum SexEnum {
  FEMALE = 0,
  MALE = 1
}

// 状态枚举
export enum UnionStatusEnum {
  NORMAL = 0,
  FROZEN = 1,
  DELETED = 2
}

// 获取工会状态选项（需要在组件中调用）
export const getUnionStatusOptions = () => [
  { label: t('union.statusAll'), value: -1 },
  { label: t('union.statusNormal'), value: 0 },
  { label: t('union.statusDeleted'), value: 2 }
]

// 获取工会状态映射（需要在组件中调用）
export const getUnionStatusMap = () => ({
  0: t('union.statusNormal'),
  1: t('union.statusFrozen'),
  2: t('union.statusDeleted')
})

// 获取性别选项（需要在组件中调用）
export const getSexOptions = () => [
  { label: t('union.male'), value: 1 },
  { label: t('union.female'), value: 0 }
]
