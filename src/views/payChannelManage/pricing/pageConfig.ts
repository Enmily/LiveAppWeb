import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'

// 数字枚举：1-待审批, 2-财务审批中, 3-产品审批中, 4-生效中
export enum ApprovalStatus {
  Pending = 1,
  FinancialApproving = 2,
  ProductApproving = 3,
  Active = 4
}
export const getPageConfig = () => {
  const searchColumns: SearchColumns = [
    {
      label: t('payChannelManage.pricing.search.mainChannelName'),
      prop: 'channelName'
    },
    {
      label: t('payChannelManage.pricing.search.subChannel'),
      prop: 'subChannelName',
      valueType: 'select'
    },
    {
      label: t('payChannelManage.pricing.search.country'),
      prop: 'countryList'
    },
    {
      label: t('payChannelManage.pricing.search.currency'),
      prop: 'coin',
      valueType: 'select',
      fieldProps: {
        placeholder: t('payChannelManage.pricing.search.currencyPlaceholder')
      },
      options: []
    },
    {
      label: t('payChannelManage.pricing.search.orderNumber'),
      prop: 'orderNo',
      valueType: 'textarea',
      fieldProps: {
        placeholder: t(
          'payChannelManage.pricing.search.orderNumberPlaceholder'
        ),
        rows: 3
      }
    },
    {
      label: t('payChannelManage.pricing.search.approvalStatus'),
      prop: 'approvalStatus',
      valueType: 'select',
      options: [
        {
          label: t('payChannelManage.pricing.approvalStatus.pending'),
          value: ApprovalStatus.Pending
        },
        {
          label: t(
            'payChannelManage.pricing.approvalStatus.financial_approving'
          ),
          value: ApprovalStatus.FinancialApproving
        },
        {
          label: t('payChannelManage.pricing.approvalStatus.product_approving'),
          value: ApprovalStatus.ProductApproving
        },
        {
          label: t('payChannelManage.pricing.approvalStatus.active'),
          value: ApprovalStatus.Active
        }
      ]
    },
    {
      label: t('payChannelManage.pricing.search.onlineRegion'),
      prop: 'area',
      valueType: 'select',
      fieldProps: {
        multiple: true,
        clearable: true
      },
      options: [
        {
          label: '中东 ME',
          value: 'ME'
        },
        {
          label: '土耳其 TR',
          value: 'TR'
        },
        {
          label: '其他 OTHER',
          value: 'OTHER'
        },
        {
          label: '全部 ALL',
          value: 'ALL'
        }
      ]
    }
  ]

  const tableColumns: TableColumnList = [
    {
      label: t('payChannelManage.pricing.table.packageOrderNumber'),
      prop: 'orderNo'
    },
    {
      label: t('payChannelManage.pricing.table.channel'),
      prop: 'channelName'
    },
    {
      label: t('payChannelManage.pricing.table.subChannel'),
      prop: 'subChannelName'
    },
    {
      label: t('payChannelManage.pricing.table.country'),
      prop: 'countryList',
      formatter: row =>
        Array.isArray(row.countryList)
          ? row.countryList
              .map((item: { country?: string }) => item?.country)
              .filter(Boolean)
              .join(',')
          : ''
    },
    {
      label: t('payChannelManage.pricing.table.currency'),
      prop: 'coin'
    },
    {
      label: t('payChannelManage.pricing.table.packageDetails'),
      prop: 'packageDetails',
      slot: 'packageDetails'
    },
    {
      label: t('payChannelManage.pricing.table.approvalStatus'),
      prop: 'approvalStatus',
      formatter: row => {
        const statusMap: Record<number, string> = {
          [ApprovalStatus.Pending]: t(
            'payChannelManage.pricing.approvalStatus.pending'
          ),
          [ApprovalStatus.FinancialApproving]: t(
            'payChannelManage.pricing.approvalStatus.financial_approving'
          ),
          [ApprovalStatus.ProductApproving]: t(
            'payChannelManage.pricing.approvalStatus.product_approving'
          ),
          [ApprovalStatus.Active]: t(
            'payChannelManage.pricing.approvalStatus.active'
          )
        }

        return (
          statusMap[Number(row.approvalStatus)] || String(row.approvalStatus)
        )
      }
    },
    {
      label: t('payChannelManage.pricing.table.operateTime'),
      prop: 'operateTime',
      formatter: row => {
        if (!row.updateTime) {
          return ''
        }

        const formattedTime = dayjs(row.updateTime).format(
          'YYYY-MM-DD HH:mm:ss'
        )

        return `${row.updateUser}-${formattedTime}`
      }
    },
    {
      label: t('payChannelManage.pricing.table.operation'),
      fixed: 'right',
      slot: 'operation',
      width: 150
    }
  ]
  const rechargePackageColumns: TableColumnList = [
    {
      prop: 'coin',
      label: t('payChannelManage.pricing.rechargePackage.currency'),
      slot: 'coin'
    },

    {
      prop: 'price',
      label: t('payChannelManage.pricing.rechargePackage.price'),
      slot: 'price'
    },
    {
      prop: 'gold',
      label: t('payChannelManage.pricing.rechargePackage.rechargeGoldCoins'),
      slot: 'rechargeGoldCoins'
    },
    {
      prop: 'goldDollar',
      label: t('payChannelManage.pricing.rechargePackage.goldCoinUnitPrice'),
      slot: 'goldCoinUnitPrice'
    },
    {
      prop: 'dollarGold',
      label: t('payChannelManage.pricing.rechargePackage.usdRechargeGoldCoins'),
      slot: 'usdRechargeGoldCoins'
    },
    {
      prop: 'firstSendGold',
      label: t(
        'payChannelManage.pricing.rechargePackage.firstRechargeBonusGold'
      ),
      slot: 'firstSendGold'
    },
    {
      prop: 'productId',
      label: t('payChannelManage.pricing.rechargePackage.packageId'),
      slot: 'productId'
    },
    {
      label: t('payChannelManage.pricing.rechargePackage.operation'),
      width: 160,
      fixed: 'right',
      slot: 'operation'
    }
  ]
  // 套餐详情预览专用列配置（不包含操作列）
  const packageDetailsColumns: TableColumnList = [
    {
      prop: 'coin',
      label: t('payChannelManage.pricing.packageDetails.currency'),
      slot: 'currency'
    },
    {
      prop: 'price',
      label: t('payChannelManage.pricing.packageDetails.price'),
      slot: 'price'
    },
    {
      prop: 'gold',
      label: t('payChannelManage.pricing.packageDetails.rechargeGoldCoins')
    },
    {
      prop: 'goldDollar',
      label: t('payChannelManage.pricing.packageDetails.goldCoinUnitPrice')
    },
    {
      prop: 'dollarGold',
      label: t('payChannelManage.pricing.packageDetails.usdRechargeGoldCoins')
    },
    {
      prop: 'firstSendGold',
      label: t(
        'payChannelManage.pricing.rechargePackage.firstRechargeBonusGold'
      )
    },
    {
      prop: 'productId',
      label: t('payChannelManage.pricing.rechargePackage.packageId')
    }
  ]

  return {
    searchColumns,
    tableColumns,
    rechargePackageColumns,
    packageDetailsColumns
  }
}
