import { $t } from '@/plugins/i18n'

export default {
  path: '/event-config',
  name: 'EventConfig',
  component: () => import('@/layout/index.vue'),
  redirect: '/event-config/splash-screen',
  meta: {
    icon: 'ri/settings-5-line',
    title: $t('menus.eventConfig'),
    rank: 10
  },
  children: [
    {
      path: '/event-config/splash-screen',
      name: 'SplashScreen',
      component: () => import('@/views/eventConfig/splashScreen/index.vue'),
      meta: {
        title: $t('menus.splashScreen'),
        showParent: true,
        i18nModule: 'splashScreen'
      }
    }
  ]
} satisfies RouteConfigsTable
