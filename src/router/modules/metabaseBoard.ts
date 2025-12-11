import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/metabaseBoard',
  name: 'MetabaseBoard',
  component: Layout,
  meta: {
    title: $t('menus.metabaseBoard'),
    icon: 'ep:avatar',
    rank: 3
  },
  children: [
    {
      path: '/metabaseBoard/board-salary-list',
      name: 'BoardSalaryList',
      component: () => import('@/views/metabaseBoard/salaryList.vue'),
      meta: {
        title: $t('menus.boardSalaryList'),
        showParent: true,
        i18nModule: 'boardSalaryList'
      }
    }
  ]
} satisfies RouteConfigsTable
