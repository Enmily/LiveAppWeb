<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchCaptcha } from '@/api/user'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'Captcha'
})

const emit = defineEmits<{
  refresh: [id: string]
}>()

const code = defineModel<string>({
  default: ''
})
const captchaId = ref<string>('')
const captchaImage = ref<string>('')
const loading = ref(false)
const isError = ref(false)
const errorText = computed(() =>
  isError.value ? t('captcha.fetchFailed') : t('captcha.loading')
)

const initCaptcha = async () => {
  loading.value = true
  isError.value = false
  captchaId.value = ''
  captchaImage.value = ''

  try {
    const { result } = await fetchCaptcha()

    captchaId.value = result.captchaId
    captchaImage.value = result.captchaImage

    emit('refresh', captchaId.value)
  } catch (error) {
    isError.value = true
    console.error(error)
    message(t('captcha.fetchFailed'))
  } finally {
    loading.value = false
  }
}

const refreshCaptcha = () => {
  code.value = ''
  emit('refresh', '')
  initCaptcha()
}

onMounted(() => {
  refreshCaptcha()
})

defineExpose({
  refreshCaptcha
})
</script>

<template>
  <div class="captcha-area flex w-full">
    <el-input
      v-model="code"
      :placeholder="t('captcha.reg')"
      clearable
      maxlength="6"
    >
      <template #prefix>
        <IconifyIconOnline icon="ri:shield-check-fill" />
      </template>
    </el-input>

    <div
      v-loading="loading"
      class="flex-shrink-0 w-30 h-10"
    >
      <!-- 显示验证码图片 -->
      <el-image
        :src="captchaImage"
        class="max-w-30 cursor-pointer"
        alt="captcha"
        :title="t('buttons.clickRefresh')"
        @click="refreshCaptcha"
      >
        <template #error>
          <span class="text-sm">{{ errorText }}</span>
        </template>
      </el-image>
    </div>
  </div>
</template>
