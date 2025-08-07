import { MerchantTypeEnum } from '../types'
import dayjs from 'dayjs'
import { optionArrayToMap } from '@/utils/common'
import { t } from '@/plugins/i18n'

export const getColumnsConfig = () => {
  const statusOptions = [
    { label: t('wallet.goldMerchantManageList.normal'), value: 0 },
    { label: t('wallet.goldMerchantManageList.frozen'), value: 1 },
    { label: t('wallet.goldMerchantManageList.logout'), value: 2 }
  ]

  const merchantTypeOptions = [
    {
      label: t('wallet.goldMerchantManageList.level1Merchant'),
      value: MerchantTypeEnum.FIRST
    },
    {
      label: t('wallet.goldMerchantManageList.level2Merchant'),
      value: MerchantTypeEnum.SECOND
    }
  ]

  const userTableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      align: 'center'
    },
    {
      label: t('common.memberID'),
      prop: 'idNum',
      fixed: 'left',
      width: 120
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 160
    },
    {
      label: t('common.sex'),
      prop: 'sex',
      formatter: row => (row.sex === 0 ? t('common.female') : t('common.male')),
      width: 60
    },
    {
      label: 'Whatsapp',
      prop: 'mobile',
      width: 140
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar',
      width: 70
    },
    {
      label: t('common.birthday'),
      prop: 'birthday',
      width: 120,
      formatter: row => {
        if (row.birthday) {
          return dayjs(row.birthday).format('YYYY-MM-DD')
        }
        return '-'
      }
    },
    {
      label: t('common.gold'),
      prop: 'gold',
      width: 100
    },
    {
      label: t('common.credits'),
      prop: 'goldBean',
      width: 100
    },
    {
      label: t('common.status'),
      prop: 'status',
      formatter: (row, column, cellValue) => {
        const statusMap = optionArrayToMap(statusOptions)

        return statusMap[cellValue] ?? t('wallet.goldMerchantManageList.delete')
      },
      width: 80
    }
  ]

  const goldMerchantTableColumns: TableColumnList = [
    {
      label: t('common.merchantId'),
      prop: 'idNum',
      fixed: 'left',
      width: 120
    },
    {
      type: 'index',
      label: '#',
      width: 60,
      align: 'center'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 120
    },
    {
      label: t('common.shortCountryCode'),
      prop: 'sellingCountryCodes',
      minWidth: 120
    },
    {
      label: t('common.merchantType'),
      prop: 'merchantType',
      formatter: row => {
        const typeMap = optionArrayToMap(merchantTypeOptions)

        return typeMap[row.merchantType] || '-'
      },
      width: 100
    },
    {
      label: t('wallet.goldMerchantManageList.goldMerchantAssistantNum'),
      prop: 'maxChildNum',
      width: 120
    },
    {
      label: 'Whatsapp',
      prop: 'whatsapp',
      width: 140
    },
    {
      label: t('common.avatar'),
      prop: 'avatar',
      slot: 'avatar',
      width: 70
    },
    {
      label: t('common.goldBalance'),
      prop: 'gold',
      width: 100
    },
    {
      label: t('wallet.goldMerchantManageList.authenticationDate'),
      prop: 'createTime',
      width: 160
    },
    {
      label: t('common.orderNum'),
      prop: 'orderNum',
      width: 80
    },
    {
      label: t('common.status'),
      prop: 'status',
      formatter: (row, column, cellValue) => {
        const statusMap: Record<number, string> =
          optionArrayToMap(statusOptions)

        return statusMap[cellValue] ?? '-'
      },
      width: 80
    }
  ]

  return {
    userTableColumns,
    goldMerchantTableColumns
  }
}
