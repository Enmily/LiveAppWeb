import { $t } from '@/plugins/i18n'
const Layout = () => import('@/layout/index.vue')

export default {
  path: '/contentManage',
  name: 'ContentManage',
  component: Layout,
  meta: {
    title: $t('menus.contentManage'),
    icon: 'ep:notebook',
    rank: 2
  },
  children: [
    {
      path: '/content-manage/message-list',
      name: 'MessageList',
      component: () => import('@/views/contentManage/messageList/index.vue'),
      meta: {
        title: $t('menus.messageList'),
        i18nModule: 'messageList',
        showParent: true
      }
    },
    {
      path: '/content-manage/config-list',
      name: 'ConfigList',
      component: () => import('@/views/contentManage/configList/index.vue'),
      meta: {
        title: $t('menus.configList'),
        i18nModule: 'configList',
        showParent: true
      }
    }
  ]
}
