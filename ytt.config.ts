import { defineConfig } from '@kiti/yapi-to-typescript'
/**
 * categories
 * id: 分类ID，可以设置多个。设置为0时表示全部分类。获取方式：打开项目-》点开分类-》复制浏览器地址栏/api/cat_后面的数字
 * getRequestFunctionName: 获取请求函数的名称, 为区分不同活动分类需要生成函数名时加入字符来区别不同活动(例如公共分类命名中加入Common, 公会竞赛活动命名中加入GuildCompetation)
 */

export default defineConfig([
  {
    serverUrl: 'https://yapi.test.4dim.ai', // mock服务器地址
    typesOnly: false,
    target: 'typescript',
    reactHooks: {
      enabled: false
    },
    devEnvName: 'development', // 开发环境名称
    prodEnvName: 'production',
    outputFilePath: 'src/api/index.ts', // 输出文件路径
    requestFunctionFilePath: 'src/utils/http/request.ts', // 请求函数文件路径

    projects: [
      {
        // prodPrefix: '/kiti-wallet', // 生产环境接口前缀
        // kiti-wallet公共空间
        token:
          '25b531de04548398d32fd425695770df4a03646219e79fd071d2a9670239f398',
        categories: [
          // 渠道管理 & 定价 - 新支付渠道后台管理
          {
            id: 263,
            // 生成时为该分类下的接口注入前缀（开发/生产可分别设置）
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} payChannel ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/payChannel.ts'
          },
          // 渠道管理 & 定价 - 新支付渠道子渠道后台管理
          {
            id: 269,
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} payChannelSub ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/payChannelSub.ts'
          },
          // 渠道管理 & 定价 - 渠道套餐管理
          {
            id: [272, 347],
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} payChannelSet ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/payChannelSet.ts'
          },
          // 渠道管理 & 定价 - 新支付渠道后台排序管理
          {
            id: 275,
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} payChannelSort ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/payChannelSort.ts'
          }
        ]
      },
      {
        token:
          '1df26f28433740145b2debdd242700f40e55737148fdc47ddd005bd27200101e',
        categories: [
          {
            id: 365,
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} payChannelSet ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/payChannelSet.ts'
          }
        ]
      },
      {
        // 游戏币管理后台
        token:
          '0e5a197243ea648d8f1ae0fa08cb66373f15090a9aefe102e322921f061f370e',
        categories: [
          {
            id: 293,
            isNewFile: false,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} gameCoinManage ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/gameCoinManage.ts' // 输出文件路径
          }
        ]
      },
      {
        // kiti-admin公共空间
        token:
          '1df26f28433740145b2debdd242700f40e55737148fdc47ddd005bd27200101e',
        categories: [
          {
            id: 392,
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} sso ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/sso.ts' // 输出文件路径
          },
          {
            id: 437,
            // isNewFile: true,
            getRequestFunctionName(interfaceInfo, changeCase) {
              return changeCase.camelCase(
                `${interfaceInfo.method} withdrawalRecord ${interfaceInfo.parsedPath.name}`
              )
            },
            outputFilePath: 'src/api/withdrawalRecord.ts'
          }
        ]
      }
    ]
  }
])
