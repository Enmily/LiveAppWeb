<script setup lang="ts">
import { computed, ref } from 'vue'
import { getLangOptions } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: [
    payload: {
      targetLangs: string[]
      versionName: string
    },
    done: () => void
  ]
}>()

const currentLang = ref('')
const selectedLangs = ref<string[]>([])
// 目前功能未实现：仅保留表单位，展示语言选项
const autoTranslateLangs = ref<string[]>([])
const versionName = ref('')
const confirmLoading = ref(false)

const targetLangOptions = computed(() => getLangOptions())

const open = (lang: string, currentVersionName: string) => {
  currentLang.value = lang
  selectedLangs.value = []
  autoTranslateLangs.value = []
  versionName.value = currentVersionName
  visible.value = true
}

const close = () => {
  visible.value = false
  selectedLangs.value = []
  autoTranslateLangs.value = []
  versionName.value = ''
  currentLang.value = ''
  confirmLoading.value = false
}

const handleCancel = () => {
  close()
}

const handleOk = () => {
  confirmLoading.value = false

  const trimmedName = versionName.value.trim()
  const targetLangs = selectedLangs.value.filter(
    lang => lang !== currentLang.value
  )

  if (!targetLangs.length) {
    message(t('lowcodeRulePage.translateModal.selectTargetLang'), {
      type: 'warning'
    })
    return
  }

  if (!trimmedName) {
    message(t('lowcodeRulePage.validator.contentNameRequired'), {
      type: 'warning'
    })
    return
  }

  confirmLoading.value = true

  emit('ok', { targetLangs, versionName: trimmedName }, () => {
    close()
  })
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('lowcodeRulePage.translateModal.title')"
    width="520"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form label-width="120px">
      <el-form-item :label="t('lowcodeRulePage.translateModal.targetLangs')">
        <el-checkbox-group v-model="selectedLangs">
          <el-checkbox
            v-for="item in targetLangOptions"
            :key="item.value"
            :value="item.value"
            :disabled="item.value === currentLang"
          >
            {{ item.label }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item :label="t('lowcodeRulePage.translateModal.autoTranslate')">
        <el-checkbox-group v-model="autoTranslateLangs">
          <el-checkbox
            v-for="item in targetLangOptions"
            :key="item.value"
            :value="item.value"
            disabled
          >
            {{ item.label }}
          </el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item
        :label="t('lowcodeRulePage.translateModal.versionName')"
        required
      >
        <el-input
          v-model="versionName"
          :placeholder="t('lowcodeRulePage.placeholders.contentName')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
