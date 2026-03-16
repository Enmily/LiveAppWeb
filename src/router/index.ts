import {
  type DataInfo,
  // getToken,
  multipleTabsKey,
  removeToken,
  userKey
} from '@/utils/auth'

import {
  type RouteComponent,
  type RouteRecordRaw,
  type Router,
  createRouter
} from 'vue-router'
import {
  ascending,
  findRouteByPath,
  formatFlatteningRoutes,
  formatTwoStageRoutes,
  getHistoryMode,
  getTopMenu,
  handleAliveRoute,
  initRouter,
  isOneOfArray
} from './utils'
import {
  cloneDeep,
  isAllEmpty,
  isUrl,
  openLink,
  storageLocal
} from '@pureadmin/utils'
import { isSSOEnabled, redirectToSSOLogin } from '@/utils/sso'
// import '@/utils/sso'
import { loadI18nModule, t } from '@/plugins/i18n'
import Cookies from 'js-cookie'
import NProgress from '@/utils/progress'
import { buildHierarchyTree } from '@/utils/tree'
import { getConfig } from '@/config'
import remainingRouter from './modules/remaining'
import { useMultiTagsStoreHook } from '@/store/modules/multiTags'
import { usePermissionStoreHook } from '@/store/modules/permission'
import { useUserStoreHook } from '@/store/modules/user'

/** 除以下路由文件外，其他均为后端路由 */
const modules: Record<string, any> = import.meta.glob(
  ['./modules/**/{error,home,system,liveManage}.ts'],
  { eager: true }
)

/** 原始静态路由（未做任何处理） */
const routes = []

Object.keys(modules).forEach(key => {
  routes.push(modules[key].default)
})

/** 导出处理后的静态路由（三级及以上的路由全部拍成二级） */
export const constantRoutes: Array<RouteRecordRaw> = formatTwoStageRoutes(
  formatFlatteningRoutes(buildHierarchyTree(ascending(routes.flat(Infinity))))
)

/** 初始的静态路由，用于退出登录时重置路由 */
const initConstantRoutes: Array<RouteRecordRaw> = cloneDeep(constantRoutes)

/** 用于渲染菜单，保持原始层级 */
export const constantMenus: Array<RouteComponent> = ascending(
  routes.flat(Infinity)
).concat(...remainingRouter)

/** 不参与菜单的路由 */
export const remainingPaths = Object.keys(remainingRouter).map(
  v => remainingRouter[v].path
)

/** 创建路由实例 */
export const router: Router = createRouter({
  history: getHistoryMode(import.meta.env.VITE_ROUTER_HISTORY),
  routes: constantRoutes.concat(...(remainingRouter as any)),
  strict: true,
  scrollBehavior(to, from, savedPosition) {
    return new Promise(resolve => {
      if (savedPosition) {
        return savedPosition
      }
      if (from.meta.saveSrollTop) {
        const top: number =
          document.documentElement.scrollTop || document.body.scrollTop

        resolve({ left: 0, top })
      }
    })
  }
})

/** 重置路由 */
export function resetRouter() {
  router.clearRoutes()
  for (const route of initConstantRoutes.concat(...(remainingRouter as any))) {
    router.addRoute(route)
  }
  router.options.routes = formatTwoStageRoutes(
    formatFlatteningRoutes(buildHierarchyTree(ascending(routes.flat(Infinity))))
  )
  usePermissionStoreHook().clearAllCachePage()
}

/** 路由白名单 */
const whiteList = ['/login']

/** SSO路由白名单（不需要SSO验证的页面） */
const ssoWhiteList = ['/login', '/error/403', '/error/404', '/error/500']

const { VITE_HIDE_HOME } = import.meta.env

router.beforeEach(async (to: ToRouteType, _from, next) => {
  // 根据路由加载对应模块的国际化
  if (to.meta?.i18nModule) {
    await loadI18nModule(to.meta.i18nModule)
  }

  if (to.meta?.keepAlive) {
    handleAliveRoute(to, 'add')
    // 页面整体刷新和点击标签页刷新
    if (_from.name === undefined || _from.name === 'Redirect') {
      handleAliveRoute(to)
    }
  }
  const userInfo = storageLocal().getItem<DataInfo<number>>(userKey)?.userInfo

  NProgress.start()
  const externalLink = isUrl(to?.name as string)

  if (!externalLink) {
    to.matched.some(item => {
      if (!item.meta.title) {
        return ''
      }
      const Title = getConfig().Title

      // app.title
      if (Title) {
        document.title = `${t(item.meta.title)} | ${t(Title)}`
      } else {
        document.title = t(item.meta.title)
      }
    })
  }
  /** 如果已经登录并存在登录信息后不能跳转到路由白名单，而是继续保持在当前页面 */
  function toCorrectRoute() {
    whiteList.includes(to.fullPath) ? next(_from.fullPath) : next()
  }
  if (Cookies.get(multipleTabsKey) && userInfo) {
    // 无权限跳转403页面
    if (to.meta?.roles && !isOneOfArray(to.meta?.roles, userInfo?.roles)) {
      next({ path: '/error/403' })
    }
    // 开启隐藏首页后在浏览器地址栏手动输入首页welcome路由则跳转到404页面
    if (VITE_HIDE_HOME === 'true' && to.fullPath === '/welcome') {
      next({ path: '/error/404' })
    }
    if (_from?.name) {
      // name为超链接
      if (externalLink) {
        openLink(to?.name as string)
        NProgress.done()
      } else {
        toCorrectRoute()
      }
    } else {
      // 刷新
      if (
        usePermissionStoreHook().wholeMenus.length === 0 &&
        to.path !== '/login'
      ) {
        try {
          // 立即执行一次，确保路由是根据最新用户信息生成的
          await useUserStoreHook().getNewUserInfo()
        } catch {
          next({ path: '/login' })
          return
        }

        initRouter().then((router: Router) => {
          if (!useMultiTagsStoreHook().getMultiTagsCache) {
            const { path } = to
            const route = findRouteByPath(
              path,
              router.options.routes[0].children
            )

            getTopMenu(true)
            // query、params模式路由传参数的标签页不在此处处理
            if (route && route.meta?.title) {
              if (isAllEmpty(route.parentId) && route.meta?.backstage) {
                // 此处为动态顶级路由（目录）
                const { path, name, meta } = route.children[0]

                useMultiTagsStoreHook().handleTags('push', {
                  path,
                  name,
                  meta
                })
              } else {
                const { path, name, meta } = route

                useMultiTagsStoreHook().handleTags('push', {
                  path,
                  name,
                  meta
                })
              }
            }
          }
          // 确保动态路由完全加入路由列表并且不影响静态路由
          // （注意：动态路由刷新时router.beforeEach可能会触发两次，
          // 第一次触发动态路由还未完全添加，第二次动态路由才完全添加到路由列表，
          // 如果需要在router.beforeEach做一些判断可以在to.name存在的条件下去判断，这样就只会触发一次）
          if (isAllEmpty(to.name)) {
            router.push(to.fullPath)
          }
        })
      }
      toCorrectRoute()
    }
  } else {
    if (to.path !== '/login') {
      if (whiteList.indexOf(to.path) !== -1) {
        next()
      } else {
        // 如果存在token（即使暂时没有userInfo），优先尝试拉取用户信息，避免SSO回调后立刻再次跳转SSO
        // const tokenData = getToken()

        // if (tokenData?.token) {
        //   try {
        //     await useUserStoreHook().getNewUserInfo()
        //     toCorrectRoute()
        //     return
        //   } catch {
        //     // 拉取失败再按原逻辑处理
        //   }
        // }
        // 避免刷新过程中误清 token
        // 如果启用了SSO且不在SSO白名单中，跳转到SSO登录
        if ((await isSSOEnabled()) && ssoWhiteList.indexOf(to.path) === -1) {
          removeToken()
          await redirectToSSOLogin()
          return
        }
        removeToken()
        next({ path: '/login' })
      }
    } else {
      // 访问 /login 页面，如果启用了 SSO，跳转到 SSO 登录
      if (await isSSOEnabled()) {
        await redirectToSSOLogin()
        return
      }
      next()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})

export default router
