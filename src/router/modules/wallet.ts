import { $t } from '@/plugins/i18n'
const Layout = () => import('@/layout/index.vue')

export default {
  path: '/wallet',
  name: 'Wallet',
  component: Layout,
  meta: {
    title: $t('menus.wallet'),
    icon: 'ep:wallet',
    rank: 2
  },
  children: [
    {
      path: '/wallet/recharge-and-coin',
      meta: {
        title: $t('menus.rechargeAndCoin')
      },
      children: [
        //     {
        //       path: '/wallet/recharge-and-coin/gold-manage',
        //       name: 'GoldManage',
        //       component: () =>
        //         import('@/views/wallet/rechargeAndCoin/goldManage/index.vue'),
        //       meta: {
        //         title: $t('menus.goldManage'),
        //         showParent: true,
        //         i18nModule: 'goldManage'
        //       }
        //     },
        //     {
        //       path: '/wallet/recharge-and-coin/gold-recharge-order-list',
        //       name: 'GoldRecordDetail',
        //       component: () =>
        //         import(
        //           '@/views/wallet/rechargeAndCoin/goldRechargeOrderList/index.vue'
        //         ),
        //       meta: {
        //         title: $t('menus.goldRechargeOrderList'),
        //         i18nModule: 'goldRechargeOrderList'
        //       }
        //     },
        //     {
        //       path: '/wallet/recharge-and-coin/gold-record',
        //       name: 'GoldRecord',
        //       component: () =>
        //         import('@/views/wallet/rechargeAndCoin/goldRecord/index.vue'),
        //       meta: {
        //         title: $t('menus.goldRecord'),
        //         i18nModule: 'goldRecord'
        //       }
        //     }
        {
          path: '/wallet/recharge-and-coin/gold-record-list',
          name: 'GoldRecordList',
          component: () =>
            import('@/views/wallet/rechargeAndCoin/goldRecordList/index.vue'),
          meta: {
            title: $t('menus.goldRecordList'),
            i18nModule: 'goldRecordList'
          }
        }
      ]
    },
    {
      path: '/wallet/withdrawal-and-point',
      meta: {
        title: $t('menus.withdrawAndPoint')
      },
      children: [
        {
          path: '/wallet/withdrawal-and-point/account-bill-list',
          name: 'AccountBillList',
          component: () =>
            import('@/views/wallet/withdrawalAndPoint/accountBillList/index.vue'),
          meta: {
            title: $t('menus.accountBillList'),
            showParent: true,
            i18nModule: 'accountBillList'
          }
        },
        {
          path: '/wallet/withdrawal-and-point/withdrawal-audit',
          name: 'WithdrawalAudit',
          component: () =>
            import('@/views/wallet/withdrawalAndPoint/withdrawalAudit/index.vue'),
          meta: {
            title: $t('menus.withdrawalAudit'),
            showParent: true,
            i18nModule: 'withdrawalAudit'
          }
        },
        {
          path: '/wallet/withdrawal-and-point/withdrawal-record',
          name: 'WithdrawalRecord',
          component: () =>
            import('@/views/wallet/withdrawalAndPoint/withdrawalRecord/index.vue'),
          meta: {
            title: $t('menus.withdrawalRecord'),
            showParent: true,
            i18nModule: 'withdrawalRecord'
          }
        },
        {
          path: '/wallet/withdrawal-and-point/withdraw-channel-usd-rate',
          name: 'WithdrawChannelUsdRate',
          component: () =>
            import('@/views/wallet/withdrawalAndPoint/withdrawChannelUsdRate/index.vue'),
          meta: {
            title: $t('menus.withdrawChannelUsdRate'),
            showParent: true,
            i18nModule: 'withdrawChannelUsdRate'
          }
        }
      ]
    },
    {
      path: '/wallet/gold-merchant-manage',
      name: 'GoldMerchantManage',
      meta: {
        title: $t('menus.goldMerchantManage')
      },
      children: [
        {
          path: '/wallet/gold-merchant-manage/list',
          name: 'GoldMerchantList',
          component: () =>
            import('@/views/wallet/goldMerchantManage/list/index.vue'),
          meta: {
            title: $t('menus.goldMerchantList'),
            i18nModule: 'goldMerchantManageList'
          }
        },
        {
          path: '/wallet/gold-merchant-manage/gold-merchant-trans-record',
          name: 'GoldMerchantTransRecord',
          component: () =>
            import('@/views/wallet/goldMerchantManage/goldMerchantTransRecord/index.vue'),
          meta: {
            title: $t('menus.goldMerchantTransRecord'),
            i18nModule: 'goldMerchantTransRecord'
          }
        },
        {
          path: '/wallet/gold-merchant-manage/suggest',
          name: 'GoldMerchantSuggestedSellingPrice',
          component: () =>
            import('@/views/wallet/goldMerchantManage/suggestedPrice/index.vue'),
          meta: {
            title: $t('menus.goldMerchantSuggestedSellingPrice')
          }
        },
        {
          path: '/wallet/gold-merchant-manage/purchase-transfer',
          name: 'GoldMerchantPurchaseTransfer',
          component: () =>
            import('@/views/wallet/goldMerchantManage/purchaseTransfer/index.vue'),
          meta: {
            title: $t('menus.purchaseTransfer'),
            i18nModule: 'purchaseTransfer'
          }
        }
      ]
    },
    {
      path: '/wallet/salary-settlement',
      meta: {
        title: $t('menus.salarySettlement')
      },
      children: [
        {
          path: '/wallet/salary-settlement/record',
          name: 'SalarySettlementRecord',
          component: () =>
            import('@/views/wallet/salarySettlement/record/index.vue'),
          meta: {
            title: $t('menus.salarySettlementRecord'),
            showParent: true,
            i18nModule: 'salarySettlementRecord'
          }
        }
      ]
    },
    {
      path: '/wallet/currency-manage',
      meta: {
        title: $t('menus.currencyManage')
      },
      children: [
        {
          path: '/wallet/currency-manage/gold-transaction-task',
          name: 'GoldTransactionTask',
          component: () =>
            import('@/views/wallet/rechargeAndCoin/goldTransactionTask/index.vue'),
          meta: {
            title: $t('menus.goldTransactionTask'),
            i18nModule: 'goldTransactionTask'
          }
        },
        {
          path: '/wallet/currency-manage/gold-transaction-approval',
          name: 'GoldTransactionApproval',
          component: () =>
            import('@/views/wallet/rechargeAndCoin/goldTransactionApproval/index.vue'),
          meta: {
            title: $t('menus.goldTransactionApproval'),
            i18nModule: 'goldTransactionApproval'
          }
        }
      ]
    }
  ]
} satisfies RouteConfigsTable
