<h1>Kiti 运营后台 (kiti-operation-manage)</h1>

## 使用模板

[自建的 pure-admin-template 后台管理项目（国际化版本）](https://e.gitee.com/fourdimtech/repos/fourdimtech/pure-admin-template/blob/master/README.md)

## 基于模板开始开发

### 初始化相关名称与配置

1. 删除原 `README.md` 文件，使用 `README.md.example` 作为指引文件（去掉`.example` 后缀），第 1 行的 `请填写...` 修改为项目名称
2. 自行检索 `pure-admin-template`、`vue-pure-admin`、`pure-admin` 酌情进行删改
3. 根目录 `index.html` 的 `<title></title>` 和 `package.json` 的 `name` 修改为本项目英文名, `/public/platform-config.json` 的 `Title` 对应展示在标签页和界面的名称
4. `/src/layout/components/lay-footer/index.vue` 修改 `Copyright` 和超链接 `href`
5. 如有必要，可全局搜索 `5000` 修改启动 `vite serve` 时的端口号

至此，初始化相关配置已完成，可以尝试启动服务，检查名称是否正常显示

### 启动服务

项目需要 node 版本 `v22.14.0`，推荐使用 `pnpm`

1. `pnpm install` 安装依赖
2. `pnpm serve` 启动服务
3. 已配置 `ESLint`、`Prettier`、`stylelint` 等语法规范检查工具
4. 提交 `git` 之前，请先在本地执行 `pnpm lint` 检查代码规范（后续由 git hooks 实现自动检查规范）

### 组件、工具的使用

1. 配置路由：

   - 前端路由
     - 在 `src/router/index.ts` 已经封装好 `modules` 变量，它会自动获取 `src/router/modules/**/*.ts` 作为前端路由
     - 新建路由只需到上述目录自行创建 `*.ts` 文件，参考 `home.ts` 进行编写
     - 如需排除某些文件，请查看 `modules` 变量的注释
   - 后端/动态路由
     - 具体实现在 `src/router/utils.ts` 里，引入 `getAsyncRoutes` 方法 + 内部 `handleAsyncRoutes` 方法
     - 处理后端路由返回值可参考 `mock/asyncRoutes.ts`
   - 路由菜单的图标
     - 图标使用文档 [Pure 图标](https://pure-admin.cn/pages/icon/)
     - icon 图标的使用分为 3 类，`<IconifyIconOffline>`、`<IconifyIconOnline>` 和 `<FontIcon>`
     - 菜单图标使用离线 icon 组件 `<IconifyIconOffline>`，需要在 `/src/components/ReIcon/src/offlineIcon.ts` 里 `icons` 增加对应内容（详见注释）
     - 在线 icon 组件 `<IconifyIconOnline>`，使用时不需要像离线版那样 import 到项目里并注册，可以直接写 icon，通过网络请求拿到图标（要求部署所在的环境能联网）
     - `<FontIcon>` 组件

2. 全局注册组件

   - `main.ts` 里使用 `app.component()` 注册，可参考 `FontIcon` 进行注册
   - 使用 `'@pureadmin/utils'` 的 `withInstall`，可参考 `src/components/ReDialog/index.ts`

3. 全局声明 ts 类型

   - `types/global.d.ts`
   - `types/index.d.ts`
   - 可参考 `ElFormInstance` 进行全局 ts 类型声明

4. Table 组件

   - `<PureTable>` 已经全局注册，可以直接使用。它是对 el-table 的二次封装
   - 相关文档：[Element-Plus Table 文档](https://element-plus.org/zh-CN/component/table.html#table-%E8%A1%A8%E6%A0%BC)、[PureAdmin Table 文档](https://pure-admin.github.io/vue-pure-admin/#/table/index)

5. 弹框 Dialog 组件
   - template 编程方式：
     - `el-dialog` 可参考 `src/layout/components/lay-search/components/SearchModal.vue` 实现
     - [文档](https://element-plus.org/zh-CN/component/dialog.html)
   - 函数式编程方式：
     - `ReDialog` 已经在 `App.vue` 占位（不加载），使用 `addDialog` 调用组件
     - [文档](https://pure-admin.github.io/vue-pure-admin/#/components/dialog)

## 代码检查

项目已配备了 ESLint、Prettier 等代码检查工具，可以对项目代码进行检查

- ESLint(`eslint.config.js`)
- Prettier(`.prettierrc.js`)

## Git Commit 提交规范

参考 [vue 规范](https://github.com/vuejs/vue/blob/dev/.github/COMMIT_CONVENTION.md)

e.g.
`wip: support login (#11)`
`test(reactivity): add tests for reactive (#12)`
`feat: add gift page function (#13)`

- feat 增加新功能
- fix 修复问题/BUG
- style 代码风格相关无影响运行结果的
- perf 优化/性能提升
- refactor 重构
- revert 撤销修改
- test 测试相关
- build 构建相关
- docs 文档/注释
- chore 依赖更新/脚手架配置修改等
- workflow 工作流改进
- ci 持续集成
- types 类型定义文件更改
- wip 开发中
- release 发布
