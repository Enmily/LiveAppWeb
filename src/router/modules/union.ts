import { $t } from '@/plugins/i18n'

/** 作为后端路由 `src/api/routes.ts`，前端已在 `src/router/index.ts:46` 屏蔽 */
export default {
  path: 'live',
  name: 'Live',
  redirect: '/live/UnionList',
  meta: {
    icon: 'ri:live-line',
    title: $t('menus.live'),
    rank: 11
  },
  children: [
    {
      path: '/live/UnionList',
      name: 'UnionList',
      component: () => import('@/views/union/UnionList.vue'),
      meta: {
        title: $t('menus.unionList'),
        i18nModule: 'unionList'
      }
    }
  ]
} satisfies RouteConfigsTable
