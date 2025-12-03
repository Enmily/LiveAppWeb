import type { OperationManageItem } from './types'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

const getCoinTypeOption = () => [
  { label: t('game.operationManage.availableCoins'), value: 0 },
  { label: t('game.operationManage.frozenCoins'), value: 1 }
]

const getAvailableTypeOption = () => [
  { label: t('game.operationManage.availableTimeExpired'), value: 2 },
  { label: t('game.operationManage.availableTimeValid'), value: 1 }
]

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('game.operationManage.taskId'),
    prop: 'id'
  },
  {
    label: t('game.operationManage.userId'),
    prop: 'userId'
  },
  {
    label: t('game.operationManage.coinType'),
    prop: 'coinType',
    valueType: 'select',
    options: getCoinTypeOption(),
    fieldProps: {
      clearable: true
    }
  },
  {
    label: t('game.operationManage.sendCoins'),
    prop: 'sendCoins'
  },
  {
    label: t('game.operationManage.remainCoins'),
    prop: 'remainCoins'
  },
  {
    label: t('game.operationManage.availableTime'),
    prop: 'availableType',
    valueType: 'select',
    options: getAvailableTypeOption(),
    fieldProps: {
      clearable: true
    }
  },
  {
    label: t('common.status'),
    prop: 'status',
    valueType: 'select',
    options: getStatusOption(),
    fieldProps: {
      clearable: true
    }
  },
  {
    label: t('game.operationManage.operator'),
    prop: 'updateUser'
  }
]

const getStatusOption = () => [
  { label: t('game.operationManage.expired'), value: 1 },
  { label: t('game.operationManage.using'), value: 2 },
  { label: t('game.operationManage.used'), value: 3 },
  { label: t('game.operationManage.unlocking'), value: 4 },
  { label: t('game.operationManage.unlocked'), value: 5 }
]

export const getTableColumns = (): TableColumnList => [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('game.operationManage.taskId'),
    prop: 'id',
    minWidth: 120
  },
  {
    label: t('game.operationManage.userId'),
    prop: 'userId',
    minWidth: 120
  },
  {
    label: t('game.operationManage.coinType'),
    prop: 'coinType',
    minWidth: 150,
    formatter: (row: OperationManageItem) =>
      optionArrayToMap(getCoinTypeOption())[row.coinType] || ''
  },
  {
    label: t('game.operationManage.sendCoins'),
    prop: 'sendCoins',
    minWidth: 120
  },
  {
    label: t('game.operationManage.remainCoins'),
    prop: 'remainCoins',
    minWidth: 120
  },
  {
    label: t('common.status'),
    prop: 'status',
    width: 100,
    formatter: (row: OperationManageItem) =>
      optionArrayToMap(getStatusOption())[row.status] || ''
  },
  {
    label: t('game.operationManage.availableTime'),
    prop: 'availableType',
    width: 100,
    formatter: (row: OperationManageItem) =>
      row.expireTime
        ? `${row.dateTime}-${row.expireTime}`
        : t('game.operationManage.expireTime')
  },
  {
    label: t('game.operationManage.operator'),
    prop: 'updateUser',
    minWidth: 120
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    minWidth: 100,
    fixed: 'right'
  }
]
