// 模拟后端动态生成路由
import { defineFakeRoute } from 'vite-plugin-fake-server/client'

/**
 * roles：页面级别权限，这里模拟二种 "admin"、"common"
 * admin：管理员角色
 * common：普通角色
 */
const permissionRouter = {
  path: '/permission',
  meta: {
    title: 'menus.permission',
    icon: 'ep:lollipop',
    showLink: false,
    rank: 10
  },
  children: [
    {
      path: '/permission/page/index',
      name: 'PermissionPage',
      meta: {
        title: 'menus.permissionPage',
        roles: ['admin', 'common']
      }
    },
    {
      path: '/permission/button',
      meta: {
        title: 'menus.permissionButton',
        roles: ['admin', 'common']
      },
      children: [
        {
          path: '/permission/button/router',
          component: 'permission/button/index',
          name: 'PermissionButtonRouter',
          meta: {
            title: 'menus.permissionButtonRouter',
            auths: [
              'permission:btn:add',
              'permission:btn:edit',
              'permission:btn:delete'
            ]
          }
        },
        {
          path: '/permission/button/login',
          component: 'permission/button/perms',
          name: 'PermissionButtonLogin',
          meta: {
            title: 'menus.permissionButtonLogin'
          }
        }
      ]
    }
  ]
}

export default defineFakeRoute([
  {
    url: '/get-async-routes',
    method: 'get',
    response: () => ({
      success: true,
      data: [permissionRouter]
    })
  }
])
