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
    // 暂时去掉，后端y有bug，修复后上线
    // {
    //   path: '/wallet/rechargeAndCoin',
    //   meta: {
    //     title: $t('menus.rechargeAndCoin')
    //   },
    //   children: [
    //     {
    //       path: '/wallet/gold-manage',
    //       name: 'GoldManage',
    //       component: () => import('@/views/wallet/goldManage/index.vue'),
    //       meta: {
    //         title: $t('menus.goldManage'),
    //         showParent: true,
    //         i18nModule: 'goldManage'
    //       }
    //     },
    //     {
    //       path: '/wallet/gold-recharge-order-list',
    //       name: 'GoldRecordDetail',
    //       component: () =>
    //         import('@/views/wallet/goldRechargeOrderList/index.vue'),
    //       meta: {
    //         title: $t('menus.goldRechargeOrderList'),
    //         i18nModule: 'goldRechargeOrderList'
    //       }
    //     },
    //     {
    //       path: '/wallet/gold-record',
    //       name: 'GoldRecord',
    //       component: () => import('@/views/wallet/goldRecord/index.vue'),
    //       meta: {
    //         title: $t('menus.goldRecord'),
    //         i18nModule: 'goldRecord'
    //       }
    //     }
    //   ]
    // },
    // {
    //   path: '/wallet/withdrawalAndPoint',
    //   meta: {
    //     title: $t('menus.withdrawAndPoint')
    //   },
    //   children: [
    //     {
    //       path: '/wallet/account-bill-list',
    //       name: 'AccountBillList',
    //       component: () => import('@/views/wallet/accountBillList/index.vue'),
    //       meta: {
    //         title: $t('menus.accountBillList'),
    //         showParent: true,
    //         i18nModule: 'accountBillList'
    //       }
    //     }
    //   ]
    // },
    {
      path: '/wallet/goldMerchantManage',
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
          path: '/wallet/purchase-transfer',
          name: 'PurchaseTransfer',
          component: () => import('@/views/wallet/purchaseTransfer/index.vue'),
          meta: {
            title: $t('menus.purchaseTransfer'),
            i18nModule: 'purchaseTransfer'
          }
        }
      ]
    }
  ]
} satisfies RouteConfigsTable
