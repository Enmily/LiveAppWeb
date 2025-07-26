import { $t } from '@/plugins/i18n'

export default {
  path: '/gift',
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
        title: $t('menus.giftConfig')
      }
    },
    {
      path: '/gift/lucky-gift-list',
      name: 'LuckyGiftList',
      component: () => import('@/views/gift/luckyGiftList/index.vue'),
      meta: {
        title: $t('menus.luckyGiftList')
      }
    }
  ]
} satisfies RouteConfigsTable
