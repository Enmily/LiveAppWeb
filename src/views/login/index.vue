<script setup lang="ts">
import { avatar, bg, illustration } from './utils/static'
import { getTopMenu, initRouter } from '@/router/utils'
import { reactive, ref, toRaw } from 'vue'
import Motion from './utils/motion'
import { debounce } from '@pureadmin/utils'
import { loginRules } from './utils/rule'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useDataThemeChange } from '@/layout/hooks/useDataThemeChange'
import { useEventListener } from '@vueuse/core'
import { useLayout } from '@/layout/hooks/useLayout'
import { useNav } from '@/layout/hooks/useNav'
import { useRenderIcon } from '@/components/ReIcon/src/hooks'
import { useRouter } from 'vue-router'
import { useTranslationLang } from '@/layout/hooks/useTranslationLang'
import { useUserStoreHook } from '@/store/modules/user'

import darkIcon from '@/assets/svg/dark.svg?component'
import dayIcon from '@/assets/svg/day.svg?component'
import globalization from '@/assets/svg/globalization.svg?component'

import Check from '~icons/ep/check'
import Lock from '~icons/ri/lock-fill'
import User from '~icons/ri/user-3-fill'

import CaptchaModal from '@/components/login/CaptchaModal.vue'

defineOptions({
  name: 'Login'
})

const router = useRouter()
const loading = ref(false)
const disabled = ref(false)
const ruleFormRef = ref<ElFormInstance>()

const { initStorage } = useLayout()

initStorage()
const { dataTheme, overallStyle, dataThemeChange } = useDataThemeChange()

dataThemeChange(overallStyle.value)
const { title, getDropdownItemStyle, getDropdownItemClass } = useNav()
const { locale, translationCh, translationEn } = useTranslationLang()

const ruleForm = reactive({
  username: '',
  password: ''
})

const onLogin = async (formEl: ElFormInstance | undefined, code: string) => {
  if (!formEl) {
    return
  }
  await formEl.validate(async valid => {
    if (valid) {
      loading.value = true

      /*
        旧后台后端接口返回的登录结果里，只有 token 和 username，
        没有 avatar 和 nickname 等其他信息，需要在 src/api/user.ts、src/utils/auth.ts 中对应修改 ts 类型
      */
      useUserStoreHook()
        .loginByUsername({
          username: ruleForm.username,
          password: ruleForm.password,
          code
        })
        .then(res => {
          if (res.success) {
            // 获取后端路由
            return initRouter().then(() => {
              disabled.value = true
              router
                .push(getTopMenu(true).path)
                .then(() => {
                  message(t('login.loginSuccess'), { type: 'success' })
                })
                .finally(() => {
                  disabled.value = false
                })
            })
          }
          message(`${t('login.loginFail')}! ${res.message || ''}`, {
            type: 'error'
          })
        })
        .finally(() => (loading.value = false))
    }
  })
}

const captchaRef = ref()
const onCorrect = (code: string) => {
  onLogin(ruleFormRef.value, code)
}
const beforeSubmit = async () => {
  try {
    if (await ruleFormRef.value.validate()) {
      captchaRef.value.show()
    }
  } catch (error) {
    // ignore
  }
}

const immediateDebounce: any = debounce(() => beforeSubmit(), 1000, true)

useEventListener(document, 'keydown', ({ code }) => {
  if (
    ['Enter', 'NumpadEnter'].includes(code) &&
    !disabled.value &&
    !loading.value
  ) {
    immediateDebounce(ruleFormRef.value)
  }
})
</script>

<template>
  <div class="select-none">
    <img
      :src="bg"
      class="wave"
    />

    <div class="flex-c absolute right-5 top-3">
      <!-- 主题 -->
      <el-switch
        v-model="dataTheme"
        inline-prompt
        :active-icon="dayIcon"
        :inactive-icon="darkIcon"
        @change="dataThemeChange"
      />

      <!-- 国际化 -->
      <el-dropdown trigger="click">
        <globalization
          class="hover:text-primary hover:bg-[transparent]! w-[20px] h-[20px] ml-1.5 cursor-pointer outline-hidden duration-300"
        />

        <template #dropdown>
          <el-dropdown-menu class="translation">
            <el-dropdown-item
              :style="getDropdownItemStyle(locale, 'zh')"
              :class="['dark:text-white!', getDropdownItemClass(locale, 'zh')]"
              @click="translationCh"
            >
              <IconifyIconOffline
                v-show="locale === 'zh'"
                class="check-zh"
                :icon="Check"
              />
              简体中文
            </el-dropdown-item>

            <el-dropdown-item
              :style="getDropdownItemStyle(locale, 'en')"
              :class="['dark:text-white!', getDropdownItemClass(locale, 'en')]"
              @click="translationEn"
            >
              <span
                v-show="locale === 'en'"
                class="check-en"
              >
                <IconifyIconOffline :icon="Check" />
              </span>
              English
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <div class="login-container">
      <div class="img">
        <component :is="toRaw(illustration)" />
      </div>

      <div class="login-box">
        <div class="login-form">
          <avatar class="avatar" />

          <Motion>
            <h2 class="outline-hidden">{{ title }}</h2>
          </Motion>

          <el-form
            ref="ruleFormRef"
            :model="ruleForm"
            :rules="loginRules"
            size="large"
          >
            <Motion :delay="100">
              <el-form-item
                :rules="[
                  {
                    required: true,
                    message: t('login.usernameReg'),
                    trigger: 'blur'
                  }
                ]"
                prop="username"
              >
                <el-input
                  v-model="ruleForm.username"
                  clearable
                  autocomplete="on"
                  :placeholder="t('login.username')"
                  :prefix-icon="useRenderIcon(User)"
                />
              </el-form-item>
            </Motion>

            <Motion :delay="150">
              <el-form-item prop="password">
                <el-input
                  v-model="ruleForm.password"
                  clearable
                  show-password
                  autocomplete="on"
                  :placeholder="t('login.password')"
                  :prefix-icon="useRenderIcon(Lock)"
                />
              </el-form-item>
            </Motion>

            <Motion :delay="250">
              <el-button
                class="w-full mt-4!"
                size="default"
                type="primary"
                :loading="loading"
                :disabled="disabled"
                @click="beforeSubmit"
              >
                {{ t('login.login') }}
              </el-button>
            </Motion>
          </el-form>
        </div>
      </div>
    </div>
  </div>

  <CaptchaModal
    ref="captchaRef"
    @correct="onCorrect"
  />
</template>

<style scoped>
@import url('@/style/login.css');
</style>

<style lang="scss" scoped>
:deep(.el-input-group__append, .el-input-group__prepend) {
  padding: 0;
}

.translation {
  ::v-deep(.el-dropdown-menu__item) {
    padding: 5px 40px;
  }

  .check-zh {
    position: absolute;
    left: 20px;
  }

  .check-en {
    position: absolute;
    left: 20px;
  }
}
</style>
