import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/user',
  name: 'User',
  component: Layout,
  redirect: '/user/list/index',
  meta: {
    title: $t('menus.userList'),
    icon: 'ep:user',
    rank: 2
  },
  children: [
    {
      path: '/user/list/index',
      name: 'UserList',
      component: () => import('@/views/user/list/index.vue'),
      meta: {
        title: $t('menus.userList')
      }
    }
  ]
} satisfies RouteConfigsTable
