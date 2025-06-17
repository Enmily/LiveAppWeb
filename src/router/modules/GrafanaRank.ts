import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/grafanaRank',
  name: 'GrafanaRank',
  component: Layout,
  redirect: '/grafanaRank/list',
  meta: {
    title: $t('menus.grafanaRank'),
    icon: 'ep:memo',
    rank: 2
  },
  children: [
    {
      path: '/grafanaRank/list',
      name: 'GrafanaRankList',
      component: () => import('@/views/GrafanaRank/index.vue'),
      meta: {
        title: $t('menus.grafanaRankList')
      }
    }
  ]
} satisfies RouteConfigsTable
