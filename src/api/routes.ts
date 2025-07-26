import { checkResponse } from './utils'
import { handleTree } from '@/utils/tree'
import { http } from '@/utils/http'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useUserStoreHook } from '@/store/modules/user'

/** 菜单 */
interface MenuItem {
  /** 菜单 ID */
  id: string
  /** 父菜单 ID */
  parentId: string
  /** 菜单类型（0 代表菜单、1 代表按钮）*/
  menuType: number
  /** 菜单标题 `menus.home` */
  title: string
  /** 路由名称 `Home` */
  name: string
  /** 路由路径 `/home` */
  path: string
  /** 组件路径 `home/index` */
  component: string
  /** 菜单排序 */
  menuRank: number
  /** 重定向路径 `/home` */
  redirect: string
  /** 菜单图标 `ep:lollipop` */
  icon: string
  /** 按钮权限 `permission:btn:add` */
  auths: string
  /** 多语言模块 */
  i18nModule: string
  /** 菜单是否显示链接 */
  showLink: boolean
  /** 菜单是否显示父级 */
  showParent: boolean
}

/** 菜单树结构 */
interface MenuTreeItem extends MenuItem {
  children?: MenuTreeItem[]
}

export const getAsyncRoutes = () =>
  http
    .request<BaseResponse<MenuItem[]>>('get', '/api/menu/list')
    .then(checkResponse)
    .then(res => {
      const routes = []
      const menuList: MenuTreeItem[] = handleTree(res.result)
      const formatRoute = (route: MenuTreeItem) => {
        if (route.menuType === 1) {
          return route.auths
        }

        const {
          path,
          name,
          component,
          redirect,
          icon,
          title,
          menuRank: rank,
          i18nModule,
          showParent,
          showLink
        } = route
        const routeItem = {
          path,
          name,
          ...(component ? { component } : {}),
          ...(redirect ? { redirect } : {}),
          meta: {
            icon,
            title,
            rank,
            ...(i18nModule ? { i18nModule } : {}),
            ...(showParent !== undefined ? { showParent } : {}),
            ...(showLink !== undefined ? { showLink } : {}),
            auths: []
          },
          children: []
        }

        if (route.children?.length) {
          route.children.forEach(item => {
            const child = formatRoute(item)

            if (typeof child === 'string') {
              routeItem.meta.auths.push(child)
            } else {
              routeItem.children.push(child)
            }
          })
        }

        if (!routeItem.children.length) {
          delete routeItem.children
        }
        if (!routeItem.meta.auths.length) {
          delete routeItem.meta.auths
        }

        return routeItem
      }

      for (const menu of menuList) {
        routes.push(formatRoute(menu))
      }

      return {
        success: true,
        data: routes
      }
    })
    .catch(err => {
      console.error(err)
      message(t('tips.getRoutesError'), { type: 'error' })
      useUserStoreHook().logOut()
      return {
        success: false,
        data: []
      }
    })
