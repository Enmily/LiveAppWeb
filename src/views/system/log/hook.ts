import type { LogItem } from '../types'
import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'
import { useConstants } from '../constants'

export function useActivity() {
  const { operatorTypeMap } = useConstants()

  const colProps = {
    sm: 12,
    md: 8,
    lg: 6
  }

  const searchColumns: SearchColumns = [
    {
      label: t('common.operator'),
      prop: 'operName',
      valueType: 'input'
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 50
    },
    {
      prop: 'operatorType',
      label: t('system.log.operatorType'),
      formatter: ({ operatorType }: LogItem) => operatorTypeMap[operatorType]
    },
    {
      prop: 'operName',
      label: t('common.operator')
    },
    {
      prop: 'requestStr',
      label: t('system.log.requestInfo'),
      formatter: ({ operUrl, requestMethod }: LogItem) =>
        `${requestMethod} ${operUrl}`
    },
    {
      prop: 'status',
      label: t('system.log.actionStatus'),
      formatter: ({ status }: LogItem) =>
        ({
          0: '正常',
          1: '异常'
        })[status]
    },
    {
      prop: 'createTime',
      label: t('common.operationTime'),
      formatter: ({ createTime }: LogItem) =>
        dayjs(createTime).format('YYYY-MM-DD HH:mm:ss')
    },
    {
      prop: 'action',
      slot: 'action',
      label: t('common.operate')
    }
  ]

  return {
    colProps,
    searchColumns,
    tableColumns
  }
}
