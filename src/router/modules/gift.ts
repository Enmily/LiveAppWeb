import { $t } from '@/plugins/i18n'

/** 作为后端路由 `src/api/routes.ts`，前端已在 `src/router/index.ts:46` 屏蔽 */
export default {
  path: 'gift',
  name: 'Gift',
  redirect: '/gift/config',
  meta: {
    icon: 'ri/gift-2-line',
    title: $t('menus.gift'),
    rank: 10
  },
  children: [
    {
      path: '/gift/config',
      name: 'GiftConfig',
      component: () => import('@/views/gift/config/index.vue'),

      meta: {
        title: $t('menus.giftConfig'),
        showParent: true
      }
    },
    {
      path: '/gift/lucky-gift-list',
      name: 'LuckyGiftList',
      component: () => import('@/views/gift/luckyGiftList/index.vue'),
      meta: {
        title: $t('menus.giftLuckyGiftList')
      }
    }
  ]
} satisfies RouteConfigsTable
