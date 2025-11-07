import { $t } from '@/plugins/i18n'

export default {
  path: '/dress-up',
  name: 'DressUp',
  component: () => import('@/layout/index.vue'),
  redirect: '/dress-up/list',
  meta: {
    icon: 'mingcute:t-shirt-line',
    title: $t('menus.dressUpManage'),
    rank: 20
  },
  children: [
    {
      path: '/dress-up/list',
      name: 'DressUpList',
      component: () => import('@/views/dressUp/list/index.vue'),
      meta: {
        title: $t('menus.dressUpList'),
        i18nModule: 'dressUp'
      }
    },
    {
      path: '/dress-up/distribution',
      name: 'DressUpDistribution',
      component: () => import('@/views/dressUp/distribution/index.vue'),
      meta: {
        title: $t('menus.dressDistributionList'),
        i18nModule: 'dressUp'
      }
    }
  ]
} satisfies RouteConfigsTable
