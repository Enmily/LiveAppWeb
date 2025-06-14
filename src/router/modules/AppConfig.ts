import { $t } from '@/plugins/i18n'

export default {
  path: '/config',
  name: 'Config',
  redirect: '/config/appConfig',
  meta: {
    icon: 'ri/settings-5-line',
    title: $t('menus.systemConfig'),
    rank: 11
  },
  children: [
    {
      path: '/config/appConfig',
      name: 'AppConfig',
      component: () => import('@/views/config/AppConfig/index.vue'),
      meta: {
        title: $t('menus.appConfig')
      }
    }
  ]
} satisfies RouteConfigsTable
