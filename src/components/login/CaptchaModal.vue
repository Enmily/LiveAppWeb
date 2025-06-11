<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Captcha from './Captcha.vue'
import { useI18n } from 'vue-i18n'

defineOptions({
  name: 'CaptchaModal'
})

const { t } = useI18n()

const emit = defineEmits<{
  correct: [code: string]
}>()
const isShow = ref(false)
const captchaRef = ref<typeof Captcha>()

const show = () => {
  isShow.value = true
  nextTick(() => {
    captchaRef.value.initCodeImg()
  })
}
const onCorrect = (code: string) => {
  isShow.value = false
  emit('correct', code)
}

defineExpose({
  show
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="login-captcha-modal"
    width="350"
    :title="t('captcha.title')"
    :close-on-click-modal="false"
  >
    <Captcha
      ref="captchaRef"
      @correct="onCorrect"
      @incorrect="isShow = false"
    />
  </el-dialog>
</template>
