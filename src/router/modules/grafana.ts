import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/grafana',
  name: 'Grafana',
  component: Layout,
  redirect: '/grafana/rank-list',
  meta: {
    title: $t('menus.grafanaRank'),
    icon: 'ep:memo',
    rank: 2
  },
  children: [
    {
      path: '/grafana/rank-list',
      name: 'GrafanaRankList',
      component: () => import('@/views/grafana/rank/index.vue'),
      meta: {
        title: $t('menus.grafanaRankList')
      }
    }
  ]
} satisfies RouteConfigsTable
