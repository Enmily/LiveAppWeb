<h1>自建的 pure-admin-template 后台管理项目（国际化版本）</h1>

## 参考模板

基于 pure-admin-thin 的后台项目模板（国际化版本）

## 介绍 pure-admin-thin

是基于 [vue-pure-admin](https://github.com/pure-admin/vue-pure-admin) 提炼出的架子，包含主体功能，更适合实际项目开发，打包后的大小在全局引入 [element-plus](https://element-plus.org) 的情况下仍然低于 `2.3MB`，并且会永久同步完整版的代码。开启 `brotli` 压缩和 `cdn` 替换本地库模式后，打包大小低于 `350kb`

[更多介绍...](https://github.com/pure-admin/pure-admin-thin/blob/i18n/README.md)

## 基于模板开始开发

1. git 仓库，使用当前模板建立目标新项目，将会自动拷贝所有内容
2. clone 新项目到本地，使用 `README.md.example` 替换 `README.md`，作为新项目的指引
3. 参照 新`README.md` 的 `启动服务`，检查项目启动是否正常，配置好启动服务所需的环境变量及工具
4. 项目正常启动后，修改内容，并覆盖
