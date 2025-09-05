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
    // 暂时去掉，后端有bug，修复后上线
    // {
    //   path: '/wallet/recharge-and-coin',
    //   meta: {
    //     title: $t('menus.rechargeAndCoin')
    //   },
    //   children: [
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
    //   ]
    // },
    {
      path: '/wallet/withdrawal-and-point',
      meta: {
        title: $t('menus.withdrawAndPoint')
      },
      children: [
        // {
        //   path: '/wallet/withdrawal-and-point/account-bill-list',
        //   name: 'AccountBillList',
        //   component: () =>
        //     import(
        //       '@/views/wallet/withdrawalAndPoint/accountBillList/index.vue'
        //     ),
        //   meta: {
        //     title: $t('menus.accountBillList'),
        //     showParent: true,
        //     i18nModule: 'accountBillList'
        //   }
        // }
        {
          path: '/wallet/withdrawal-and-point/withdrawal-audit',
          name: 'WithdrawalAudit',
          component: () =>
            import(
              '@/views/wallet/withdrawalAndPoint/withdrawalAudit/index.vue'
            ),
          meta: {
            title: $t('menus.withdrawalAudit'),
            showParent: true,
            i18nModule: 'withdrawalAudit'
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
            import(
              '@/views/wallet/goldMerchantManage/goldMerchantTransRecord/index.vue'
            ),
          meta: {
            title: $t('menus.goldMerchantTransRecord'),
            i18nModule: 'goldMerchantTransRecord'
          }
        },
        {
          path: '/wallet/gold-merchant-manage/suggest',
          name: 'GoldMerchantSuggestedSellingPrice',
          component: () =>
            import(
              '@/views/wallet/goldMerchantManage/suggestedPrice/index.vue'
            ),
          meta: {
            title: $t('menus.goldMerchantSuggestedSellingPrice')
          }
        },
        {
          path: '/wallet/gold-merchant-manage/purchase-transfer',
          name: 'GoldMerchantPurchaseTransfer',
          component: () =>
            import(
              '@/views/wallet/goldMerchantManage/purchaseTransfer/index.vue'
            ),
          meta: {
            title: $t('menus.purchaseTransfer'),
            i18nModule: 'purchaseTransfer'
          }
        }
      ]
    }
  ]
} satisfies RouteConfigsTable
