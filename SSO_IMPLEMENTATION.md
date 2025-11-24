# SSO单点登录实现文档

## 概述

本项目已集成SSO（Single Sign-On）单点登录功能。未登录用户访问系统时会自动跳转到SSO登录页面，登录成功后返回主页。

## 功能特性

- ✅ 自动检测登录状态，未登录时跳转SSO登录页
- ✅ 支持SSO回调处理，从URL获取token并存储到Cookie
- ✅ 支持通过接口获取用户信息（不依赖URL参数）
- ✅ 支持Token自动刷新（SSO场景使用专用刷新接口）
- ✅ 登出时调用后端登出接口并跳转到SSO登出页面
- ✅ 支持开发/生产环境切换（可配置启用/禁用SSO）
- ✅ 支持动态配置（后端接口、URL参数、LocalStorage覆盖）
- ✅ 保持原有本地登录功能，向后兼容
- ✅ 支持Token过期检查和自动刷新
- ✅ 支持用户信息轮询（每3小时）

## 配置说明

### 环境变量配置

在项目根目录的 `.env` 文件中添加以下配置：

```bash
# SSO配置
VITE_SSO_ENABLED=true                           # 是否启用SSO（true/false）
VITE_SSO_SERVER_URL=https://sso-manage.dimivolve.com/sso/auth/wecom/qrcode  # SSO服务器地址
VITE_SSO_APP_ID=new-admin                       # 应用ID
```

### 配置示例

**开发环境** (`.env.development`):

```bash
VITE_SSO_ENABLED=false  # 开发环境使用本地登录
```

**生产环境** (`.env.production`):

```bash
VITE_SSO_ENABLED=true
VITE_SSO_SERVER_URL=https://sso-manage.dimivolve.com/sso/auth/wecom/qrcode
VITE_SSO_APP_ID=new-admin
```

### 动态配置（运行时切换）

支持运行时动态切换SSO开关，无需重新上线。当部分用户SSO登录有问题时，可以快速切换到账号密码登录。

#### 配置优先级

SSO开关的优先级（从高到低）：

1. **后端全局决策** - 运行时动态配置（通过 `/api/sso/login-mode` 接口获取）
2. **URL参数** - 用于紧急降级（仅在后端启用 wecom 时生效）
3. **LocalStorage** - 用户级别控制（仅在后端启用 wecom 时生效）
4. **.env配置** - 默认配置

**重要说明：**

- 如果后端返回 `mode: 'password'`（强制禁用SSO），则 URL 参数和 LocalStorage 的覆盖会被忽略
- 如果后端返回 `mode: 'wecom'`（启用SSO），则允许 URL 参数和 LocalStorage 进行个体用户覆盖
- 后端配置会缓存到**会话内存**中（刷新页面会重新请求），不会写入 LocalStorage

#### 1. 后端接口配置（全局决策）

**场景：** 需要从后端动态获取SSO配置，支持运行时切换

**后端接口：** `GET /api/sso/login-mode`

**返回格式：**

```json
{
  "resultCode": 1,
  "result": {
    "mode": "wecom" // 或 "password"
  }
}
```

**说明：**

- `mode: "wecom"` 表示启用SSO登录
- `mode: "password"` 表示强制使用账号密码登录（会忽略 URL/LocalStorage 覆盖）
- 前端会在应用启动时调用此接口获取配置
- 配置会缓存到会话内存中，避免频繁请求
- 刷新页面时会重新请求一次

#### 2. URL参数临时禁用/启用（紧急降级）

**场景：** 当部分用户SSO登录有问题时，可以通过URL参数快速禁用SSO（仅在后端启用 wecom 时生效）

**使用方法：**

```bash
# 临时禁用SSO，使用账号密码登录
https://operation-manage.4dim.ai/#/gift/config?disable_sso=true
https://operation-manage.4dim.ai/#/gift/config?disable_sso=true

# 临时启用SSO（如果被禁用）
https://operation-manage.4dim.ai/#/gift/config?disable_sso=false

# 或者使用 enable_sso 参数
https://operation-manage.4dim.ai/#/gift/config?enable_sso=true   # 启用
https://operation-manage.4dim.ai/#/gift/config?enable_sso=false  # 禁用
```

**注意：**

- URL参数支持在search参数（`?disable_sso=true`）或hash参数（`#/path?disable_sso=true`）中
- URL参数的优先级高于LocalStorage，但低于后端配置
- 如果后端强制 `password` 模式，URL参数会被忽略
- 适合紧急降级场景，不需要修改代码或配置

#### 3. LocalStorage用户级别控制

**场景：** 某个用户想手动切换SSO开关（比如测试时），仅在后端启用 wecom 时生效

**使用方法：**

在浏览器控制台执行：

```javascript
// 导入设置函数
import { setSSOEnabled } from '@/config/sso'

// 禁用SSO，使用账号密码登录
setSSOEnabled(false)

// 启用SSO
setSSOEnabled(true)

// 清除缓存，恢复默认配置
import { clearSSOEnabledCache } from '@/config/sso'
clearSSOEnabledCache()
```

**或者直接在控制台操作LocalStorage：**

```javascript
// 禁用SSO
localStorage.setItem('sso-enabled-cache', 'false')

// 启用SSO
localStorage.setItem('sso-enabled-cache', 'true')

// 清除缓存
localStorage.removeItem('sso-enabled-cache')
```

**注意：**

- LocalStorage的优先级高于.env配置，但低于URL参数和后端配置
- 如果后端强制 `password` 模式，LocalStorage会被忽略
- 清除浏览器缓存或LocalStorage后，会恢复默认配置
- 适合用户级别的临时控制

#### 4. .env配置文件（默认配置）

**场景：** 开发环境和生产环境的默认配置

**配置方式：**

```bash
# .env 文件
VITE_SSO_ENABLED=true
VITE_SSO_SERVER_URL=https://sso-manage.dimivolve.com/sso/auth/wecom/qrcode
VITE_SSO_APP_ID=new-admin
```

**注意：**

- .env配置的优先级最低
- 需要重新构建才能生效（但在有更高优先级配置时不会使用）
- 仅在后端接口不可用时作为兜底配置

#### 动态配置使用场景

**场景1：后端全局控制（推荐）**

**问题：** 需要集中管理SSO开关，支持快速切换

**解决方案：**

1. 后端提供 `/api/sso/login-mode` 接口
2. 前端自动获取并应用
3. 支持紧急强制切换到 password 模式（忽略个体覆盖）

**优点：**

- 集中管理配置
- 支持批量切换
- 可以结合业务规则
- 支持强制禁用（password 模式）

**场景2：紧急降级**

**问题：** SSO服务器故障，部分用户无法登录

**解决方案：**

1. 通知用户访问：`https://operation-manage.4dim.ai/#/gift/config?disable_sso=true`
2. 用户可以使用账号密码登录
3. SSO恢复后，移除URL参数即可

**注意：** 如果后端强制 `password` 模式，URL参数会被忽略

**优点：**

- 无需修改代码或配置
- 立即生效，无需重新部署
- 只影响使用该URL的用户

**场景3：用户测试**

**问题：** 测试人员需要切换登录方式（仅在后端启用 wecom 时）

**解决方案：**

在浏览器控制台执行：

```javascript
setSSOEnabled(false) // 切换到账号密码登录
setSSOEnabled(true) // 切换回SSO登录
```

**优点：**

- 用户级别控制
- 不影响其他用户
- 可以随时切换

## 实现细节

### 1. 核心文件

- **`src/utils/sso.ts`**: SSO核心工具函数
  - `initSSO()`: 初始化SSO，处理回调和状态检查
  - `redirectToSSOLogin()`: 跳转到SSO登录页
  - `handleSSOCallback()`: 处理SSO回调，从URL获取token并存储
  - `logoutFromSSO()`: SSO登出，调用后端接口并跳转
  - `isSSOEnabled()`: 检查SSO是否启用（异步）
  - `cleanSSOUrl()`: 清理URL中的SSO参数

- **`src/config/sso.ts`**: SSO配置文件
  - 定义SSO配置接口和默认值
  - 实现动态配置获取（后端接口、URL参数、LocalStorage）
  - 会话内存缓存机制

- **`src/router/index.ts`**: 路由守卫
  - 集成SSO登录检查（异步）
  - 未登录时自动跳转SSO
  - 支持SSO回调参数处理

- **`src/store/modules/user.ts`**: 用户状态管理
  - 支持SSO登录
  - 支持SSO Token刷新（使用 `/api/sso/auth/refresh` 接口）
  - 登出时跳转SSO登出页
  - 用户信息轮询（每3小时）

- **`src/main.ts`**: 应用入口
  - 启动时初始化SSO（在路由初始化之前）
  - 检查登录状态并启动用户信息轮询

- **`src/utils/auth.ts`**: Token管理
  - Token存储（Cookie + LocalStorage）
  - Token获取和删除
  - 用户信息管理

- **`src/utils/http/request.ts`**: HTTP拦截器
  - Token自动注入
  - Token过期检查和自动刷新
  - SSO刷新接口白名单

### 2. 工作流程

#### 登录流程

```
用户访问系统
    ↓
应用启动，调用 initSSO()
    ↓
检查URL中是否有SSO回调参数（sso_token）
    ↓ (有回调参数)
handleSSOCallback():
  1. 清空本地旧token
  2. 从URL获取 sso_token 和 sso_refresh_token
  3. 存储token到Cookie
  4. 调用接口获取用户信息
  5. 启动用户信息轮询
  6. 清理URL参数
    ↓
路由守卫检查登录状态
    ↓ (已登录)
用户进入系统主页
    ↓ (未登录)
检查是否启用SSO
    ↓ (已启用)
跳转到SSO登录页
    ↓
用户在SSO页面登录
    ↓
SSO重定向回系统（携带 sso_token 和 sso_refresh_token）
    ↓
重复上述流程
```

#### 登出流程

```
用户点击登出
    ↓
检查是否启用SSO
    ↓ (已启用)
调用后端登出接口：POST /api/sso/auth/logout
    ↓
清除本地token和用户信息
    ↓
停止用户信息轮询
    ↓
跳转到SSO登出页
    ↓
SSO登出后重定向回系统
```

#### Token刷新流程

```
HTTP请求拦截器检查Token
    ↓
Token剩余时间 < 1分钟？
    ↓ (是)
检查是否有 refreshToken
    ↓ (有)
调用 SSO Token刷新接口：POST /api/sso/auth/refresh
    ↓
更新Token和过期时间
    ↓
继续原请求
```

### 3. SSO回调参数

SSO登录成功后，会重定向到系统并携带以下参数：

| 参数名            | 类型   | 必需 | 说明                          |
| ----------------- | ------ | ---- | ----------------------------- |
| sso_token         | string | 是   | 访问令牌（存储在Cookie中）    |
| sso_refresh_token | string | 否   | 刷新令牌（用于刷新Token）     |
| expires           | number | 否   | token过期时间（时间戳，可选） |

**回调URL示例**:

```
https://operation-manage.4dim.ai/#/gift/config?sso_token=xxx&sso_refresh_token=yyy&expires=1234567890
```

**注意：**

- 用户信息**不**从URL参数获取，而是通过调用 `/api/user/info` 接口获取
- URL参数会在处理完成后自动清理

### 4. Token管理

#### Token存储

- **Cookie**: 存储 `token`、`expires`、`refreshToken`（用于多标签页共享）
- **LocalStorage**: 存储 `userInfo`、`refreshToken`、`expires`（持久化）

#### Token过期检查

- 应用启动时（`initSSO`）检查Token是否过期
- HTTP请求拦截器检查Token剩余时间
- 如果剩余时间 < 1分钟，自动刷新Token

#### Token刷新

**SSO场景：**

```typescript
// 使用专用刷新接口
POST /api/sso/auth/refresh
{
  "refreshToken": "xxx"
}

// 返回
{
  "result": {
    "accessToken": "new_token",
    "refreshToken": "new_refresh_token",
    "expireTime": "2024-12-29T12:00:00Z"
  }
}
```

**非SSO场景：**

```typescript
// 使用原有逻辑（直接返回当前token）
```

### 5. 路由白名单

以下路由不需要SSO验证：

- `/login` - 登录页
- `/error/403` - 403错误页
- `/error/404` - 404错误页
- `/error/500` - 500错误页

### 6. 用户信息轮询

- 登录成功后自动启动轮询
- 每3小时调用一次 `/api/user/info` 获取最新用户信息
- 登出时自动停止轮询

## API接口要求

### 前端需要调用的接口

1. **获取登录模式**: `GET /api/sso/login-mode`
   - 返回：`{ result: { mode: "wecom" | "password" } }`
   - 用于判断是否启用SSO

2. **获取用户信息**: `GET /api/user/info`
   - 需要Token认证
   - 返回：用户信息对象

3. **刷新Token**: `POST /api/sso/auth/refresh`
   - 请求体：`{ refreshToken: "xxx" }`
   - 返回：`{ result: { accessToken, refreshToken, expireTime } }`

4. **SSO登出**: `POST /api/sso/auth/logout`
   - 需要Token认证
   - 用于清除后端SSO会话

### SSO服务器需要提供的接口

1. **登录页面**: `GET /sso/auth/wecom/qrcode`
   - 参数：
     - `subsystem`: 应用ID
     - `redirect_uri`: 回调地址
   - 功能：显示登录页面，用户登录成功后重定向到 `redirect_uri` 并携带token

2. **登出页面**: `GET /sso/auth/logout`（可选）
   - 参数：
     - `subsystem`: 应用ID
     - `redirect_uri`: 回调地址
   - 功能：清除SSO会话，重定向到 `redirect_uri`

## 使用指南

### 启用SSO

1. 在 `.env` 文件中设置：

   ```bash
   VITE_SSO_ENABLED=true
   VITE_SSO_SERVER_URL=https://your-sso-server.com
   VITE_SSO_APP_ID=your-app-id
   ```

2. 重启开发服务器：

   ```bash
   pnpm dev
   ```

3. 访问系统，未登录时会自动跳转到SSO登录页

### 禁用SSO（使用本地登录）

在 `.env` 文件中设置：

```bash
VITE_SSO_ENABLED=false
```

系统将使用原有的本地登录功能。

## API 参考

### `setSSOEnabled(enabled: boolean)`

设置SSO开关到LocalStorage（用户级别控制）

```typescript
import { setSSOEnabled } from '@/config/sso'

// 禁用SSO
setSSOEnabled(false)

// 启用SSO
setSSOEnabled(true)
```

### `clearSSOEnabledCache()`

清除SSO开关缓存

```typescript
import { clearSSOEnabledCache } from '@/config/sso'

// 清除缓存，恢复默认配置
clearSSOEnabledCache()
```

### `getSSOConfigSync(): SSOConfig`

同步获取SSO配置（不等待后端，仅使用URL/LocalStorage/.env）

```typescript
import { getSSOConfigSync } from '@/config/sso'

const config = getSSOConfigSync()
console.log(config.enabled) // true/false
```

**注意：** 此方法不会请求后端接口，不包含后端配置

### `getSSOConfig(): Promise<SSOConfig>`

异步获取SSO配置（包含后端配置）

```typescript
import { getSSOConfig } from '@/config/sso'

const config = await getSSOConfig()
console.log(config.enabled) // true/false
```

**说明：**

- 会请求后端接口 `/api/sso/login-mode`
- 后端配置会缓存到会话内存中
- 刷新页面时会重新请求一次

### `isSSOEnabled(): Promise<boolean>`

检查SSO是否启用（异步）

```typescript
import { isSSOEnabled } from '@/utils/sso'

const enabled = await isSSOEnabled()
if (enabled) {
  // SSO已启用
}
```

## 技术实现

### 配置缓存机制

1. **后端配置缓存：** 存储在会话内存变量 `RUNTIME_SSO_ENABLED` 中
   - 刷新页面会丢失
   - 应用启动时请求一次
   - 会话期间复用，避免频繁请求

2. **LocalStorage缓存：** 存储在 `sso-enabled-cache` 键中
   - 持久化存储
   - 用户级别控制
   - 清除浏览器缓存后失效

### 优先级判断逻辑

```typescript
// 伪代码
async function getSSOConfig() {
  // 1. 获取后端配置（全局决策）
  const backendEnabled = await getSSOEnabledFromBackend()

  if (backendEnabled !== null) {
    // 后端强制 password 模式，忽略所有覆盖
    if (!backendEnabled) {
      return { enabled: false, ...baseConfig }
    }

    // 后端启用 wecom 模式，允许个体覆盖
    const urlEnabled = getSSOEnabledFromURL()
    if (urlEnabled !== null) {
      return { enabled: urlEnabled, ...baseConfig }
    }

    const cacheEnabled = getSSOEnabledFromCache()
    if (cacheEnabled !== null) {
      return { enabled: cacheEnabled, ...baseConfig }
    }

    return { enabled: true, ...baseConfig }
  }

  // 后端不可用：允许 URL/Local 覆盖 .env 的默认
  // ...
}
```

## 测试

### 本地测试SSO

可以通过URL参数模拟SSO回调进行测试：

```
http://localhost:5000/#/?sso_token=test-token&sso_refresh_token=test-refresh-token
```

访问此URL后，系统会：

1. 解析URL参数，获取 `sso_token` 和 `sso_refresh_token`
2. 存储token到Cookie
3. 调用 `/api/user/info` 获取用户信息
4. 清理URL参数
5. 进入系统主页

**注意：** 需要确保后端接口 `/api/user/info` 可用，并且 `sso_token` 是有效的token

## 故障排查

### 1. SSO跳转不生效

- 检查 `VITE_SSO_ENABLED` 是否设置为 `true`
- 检查 `VITE_SSO_SERVER_URL` 是否正确
- 检查后端接口 `/api/sso/login-mode` 是否返回 `mode: "wecom"`
- 查看浏览器控制台是否有错误信息

### 2. 登录后无法进入系统

- 检查SSO回调URL中是否包含 `sso_token` 参数
- 检查 `/api/user/info` 接口是否正常返回用户信息
- 检查Token是否有效
- 查看浏览器控制台错误信息

### 3. Token刷新失败

- 检查 `sso_refresh_token` 是否存在
- 检查 `/api/sso/auth/refresh` 接口是否可用
- 检查接口是否在白名单中（`/sso/auth/refresh`）
- 查看浏览器控制台错误信息

### 4. 登出后没有跳转到SSO登出页

- 检查 `VITE_SSO_ENABLED` 是否为 `true`
- 检查 `VITE_SSO_SERVER_URL` 配置是否正确
- 检查后端接口 `/api/sso/auth/logout` 是否正常

### 5. URL参数清理不彻底

- 检查 `cleanSSOUrl` 函数是否正确处理hash路由
- 检查是否有其他代码在修改URL
- 查看浏览器控制台日志

### 6. 刷新页面后跳转到SSO登录页

- 检查Token是否过期
- 检查 `initSSO` 中的Token刷新逻辑
- 检查 `refreshToken` 是否存在
- 查看浏览器控制台日志

### 7. URL参数不生效

**检查：**

- URL参数是否正确：`?disable_sso=true` 或 `?enable_sso=false`
- 是否在hash路由中：需要写成 `#/path?disable_sso=true`
- 后端是否强制 `password` 模式（会忽略URL参数）
- 清除浏览器缓存后重试

### 8. LocalStorage设置不生效

**检查：**

- 是否正确调用 `setSSOEnabled(false)`
- 检查LocalStorage中是否有 `sso-enabled-cache` 键
- 后端是否强制 `password` 模式（会忽略LocalStorage）
- 清除缓存：`clearSSOEnabledCache()`

### 9. 后端配置不生效

**检查：**

- 后端接口 `/api/sso/login-mode` 是否返回正确的格式
- 接口是否在白名单中（不需要token）
- 检查浏览器控制台是否有错误
- 刷新页面后查看控制台日志

### 10. 配置被覆盖

**检查：**

- 后端是否强制 `password` 模式（会覆盖URL/LocalStorage）
- URL参数优先级是否高于LocalStorage
- 检查配置读取顺序是否符合预期

## 注意事项

1. **后端配置优先级最高**：如果后端返回 `password` 模式，其他配置都会被忽略
2. **会话内存缓存**：后端配置只缓存到会话内存，刷新页面会重新请求
3. **LocalStorage持久化**：LocalStorage中的配置会一直保留，直到清除
4. **降级机制**：如果高优先级配置不可用，会自动降级到低优先级配置
5. **不影响已登录用户**：切换SSO开关只影响未登录用户的登录流程
6. **异步方法**：所有涉及后端配置的方法都是异步的，需要使用 `await`

## 安全建议

1. **HTTPS**: 生产环境必须使用HTTPS，确保token传输安全
2. **Token验证**: 后端应验证token的有效性
3. **过期时间**: 设置合理的token过期时间（建议15分钟）
4. **刷新机制**: 实现token自动刷新机制，避免频繁登录
5. **跨域配置**: 正确配置CORS，只允许可信域名
6. **参数清理**: 及时清理URL中的敏感参数（token等）
7. **接口白名单**: Token刷新和登出接口应在白名单中，避免循环刷新

## 扩展功能

### 自定义SSO配置

可以在 `src/config/sso.ts` 中修改SSO配置：

```typescript
export async function getSSOConfig(): Promise<SSOConfig> {
  return {
    enabled: import.meta.env.VITE_SSO_ENABLED === 'true',
    serverUrl: import.meta.env.VITE_SSO_SERVER_URL || 'https://sso.example.com',
    subsystem: import.meta.env.VITE_SSO_APP_ID || 'kiti-operation',
    loginPath: '/login',
    redirectUri: `${window.location.href}`
  }
}
```

### 添加SSO白名单路由

在 `src/router/index.ts` 中修改 `ssoWhiteList`：

```typescript
const ssoWhiteList = [
  '/login',
  '/error/403',
  '/error/404',
  '/error/500',
  '/your-custom-route'
]
```

### 修改Token刷新时机

在 `src/utils/http/request.ts` 中修改刷新阈值：

```typescript
// 提前刷新：剩余时间 < 1 分钟时刷新
const shouldRefresh = remaining <= 60 * 1000 // 修改为其他值
```

### 修改用户信息轮询间隔

在 `src/store/modules/user.ts` 中修改轮询间隔：

```typescript
// 设置新的定时器，每 3 小时轮询一次
this.userInfoPollingTimer = setInterval(
  this.getNewUserInfo,
  3 * 60 * 60 * 1000 // 修改为其他值
)
```

## 代码结构

```
src/
├── utils/
│   ├── sso.ts              # SSO核心工具函数
│   ├── auth.ts             # Token管理
│   └── http/
│       └── request.ts      # HTTP拦截器（Token刷新）
├── config/
│   └── sso.ts              # SSO配置文件（动态配置）
├── router/
│   └── index.ts            # 路由守卫（SSO检查）
├── store/
│   └── modules/
│       └── user.ts         # 用户状态管理（SSO登录、刷新）
├── api/
│   └── sso.ts              # SSO相关API接口
└── main.ts                 # 应用入口（SSO初始化）
```
