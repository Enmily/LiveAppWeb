import { type OperationManageItem, isLockStatus } from './types'
import { ElTag } from 'element-plus'
import { h } from 'vue'
import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getSearchColumns = (): SearchColumns => [
  {
    label: t('game.operationManage.taskId'),
    prop: 'id',
    fieldProps: {
      placeholder: t('game.operationManage.placeholder.taskId')
    }
  },
  {
    label: t('game.operationManage.userId'),
    prop: 'userId',
    fieldProps: {
      placeholder: t('game.operationManage.placeholder.userId')
    }
  },
  {
    label: t('game.operationManage.rewardAmount'),
    prop: 'amount',
    fieldProps: {
      placeholder: t('game.operationManage.placeholder.rewardAmount')
    }
  },
  {
    label: t('game.operationManage.unlock'),
    prop: 'isLock',
    valueType: 'select',
    options: getisLockOptions(),
    fieldProps: {
      placeholder: t('game.operationManage.placeholder.unlock'),
      clearable: true
    }
  },
  {
    label: t('game.operationManage.date'),
    prop: 'timeRange',
    valueType: 'date-picker',
    fieldProps: {
      type: 'daterange',
      startPlaceholder: t('game.operationManage.placeholder.startTime'),
      endPlaceholder: t('game.operationManage.placeholder.endTime'),
      clearable: true,
      format: 'YYYY-MM-DD',
      valueFormat: 'YYYY-MM-DD'
    }
  },
  {
    label: t('game.operationManage.operator'),
    prop: 'updateUser',
    fieldProps: {
      placeholder: t('game.operationManage.placeholder.operator')
    }
  }
]

const getisLockOptions = () => [
  { label: t('game.operationManage.unlocked'), value: isLockStatus.UNLOCKED },
  { label: t('game.operationManage.locked'), value: isLockStatus.LOCKED }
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
    label: t('game.operationManage.rewardAmount'),
    prop: 'amount',
    minWidth: 150,
    formatter: (row: OperationManageItem) => row.amount + ''
  },
  {
    label: t('game.operationManage.unlock'),
    prop: 'isLock',
    width: 100,
    formatter: (row: OperationManageItem) => {
      // 创建枚举值到文案的映射
      const isLockMap = optionArrayToMap(getisLockOptions())

      // 确保 isLock 值能正确映射到枚举
      const lockStatus = row.isLock as isLockStatus

      return h(
        ElTag,
        {
          type: lockStatus === isLockStatus.UNLOCKED ? 'success' : 'danger'
        },
        () =>
          isLockMap[lockStatus] ||
          (lockStatus === isLockStatus.UNLOCKED
            ? t('game.operationManage.unlocked')
            : t('game.operationManage.locked'))
      )
    }
  },
  {
    label: t('game.operationManage.time'),
    prop: 'dateTime',
    minWidth: 180,
    formatter: (row: OperationManageItem) => row.dateTime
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
