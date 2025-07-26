import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/user',
  name: 'User',
  component: Layout,
  redirect: '/user/list',
  meta: {
    title: $t('menus.user'),
    icon: 'ri/group-line',
    rank: 2
  },
  children: [
    {
      path: '/user/list',
      name: 'UserList',
      component: () => import('@/views/user/list/index.vue'),
      meta: {
        title: $t('menus.userList')
      }
    }
  ]
} satisfies RouteConfigsTable
