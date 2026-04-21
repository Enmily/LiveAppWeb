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
    }
  ]
} satisfies RouteConfigsTable
