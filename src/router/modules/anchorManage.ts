import { $t } from '@/plugins/i18n'

export default {
  path: '/anchor',
  name: 'Anchor',
  meta: {
    icon: 'ep:avatar',
    title: $t('menus.anchorManage'),
    rank: 12
  },
  children: [
    {
      path: '/anchor/pk-list',
      name: 'PkList',
      component: () => import('@/views/anchorManage/pkList/index.vue'),
      meta: {
        title: $t('menus.anchorPkList'),
        showParent: true,
        i18nModule: 'pkList'
      }
    }
  ]
} satisfies RouteConfigsTable
