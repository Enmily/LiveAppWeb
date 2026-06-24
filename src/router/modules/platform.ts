import { $t } from '@/plugins/i18n'
export default {
  path: 'platform',
  name: 'Platform',
  redirect: '/platform/whiteBlackList',
  meta: {
    icon: 'ri:live-line',
    title: $t('menus.platform'),
    rank: 11
  },
  children: [
    {
      path: '/platform/whiteBlackList',
      name: 'WhiteBlackList',
      component: () => import('@/views/platform/whiteBlackList/index.vue'),
      meta: {
        title: $t('menus.whiteBlackList'),
        i18nModule: 'whiteBlackList'
      }
    },
    {
      path: '/platform/bigRWhitelist',
      name: 'BigRWhitelist',
      component: () => import('@/views/platform/bigRWhitelist/index.vue'),
      meta: {
        title: $t('menus.bigRWhitelist'),
        i18nModule: 'bigRWhitelist'
      }
    },
    {
      path: '/platform/whiteListCenter',
      name: 'WhiteListCenter',
      component: () => import('@/views/platform/whiteListCenter/index.vue'),
      meta: {
        title: $t('menus.whiteListCenter'),
        i18nModule: 'whiteListCenter'
      }
    }
  ]
} satisfies RouteConfigsTable
