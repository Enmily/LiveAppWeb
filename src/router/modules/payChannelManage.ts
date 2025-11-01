import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/pay-channel-manage',
  name: 'PayChannelManage',
  component: Layout,
  redirect: '/pay-channel-manage/index',
  meta: {
    title: $t('menus.payChannelManage'),
    icon: 'ep:user',
    rank: 2
  },
  children: [
    {
      path: '/pay-channel-manage/index',
      name: 'PayChannelManageIndex',
      component: () => import('@/views/payChannelManage/index.vue'),
      meta: {
        title: $t('menus.payChannelManage'),
        i18nModule: 'payChannelManage'
      }
    }
  ]
} satisfies RouteConfigsTable
