import { $t } from '@/plugins/i18n'

const Layout = () => import('@/layout/index.vue')

export default {
  path: '/ai-assistant',
  name: 'AiAssistantManage',
  component: Layout,
  redirect: '/ai-assistant/index',
  meta: {
    icon: 'ri/robot-line',
    title: $t('menus.aiAssistantManage'),
    rank: 12
  },
  children: [
    {
      path: '/ai-assistant/index',
      name: 'AiAssistant',
      component: () => import('@/views/aiAssistant/index.vue'),
      meta: {
        title: $t('menus.aiAssistant'),
        i18nModule: 'aiAssistant'
      }
    }
  ]
} satisfies RouteConfigsTable
