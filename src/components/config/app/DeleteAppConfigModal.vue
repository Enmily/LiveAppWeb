<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { AppConfigData } from '@/types/appConfig'
import { addOrUpdate } from '@/api/appConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AppConfigModal'
})

const isShow = ref(false)
const emit = defineEmits(['submit'])

const formRef = ref<ElFormInstance>()
const form = reactive({
  id: '',
  configName: '',
  configNameConfirm: ''
})

const disabled = computed(() => form.configName !== form.configNameConfirm)

const rules: ElFormRules = {
  configName: [
    {
      required: true,
      message: '请输入配置名',
      trigger: 'blur'
    }
  ]
}

const showDelete = (row: typeof form) => {
  isShow.value = true
  form.id = row.id
  form.configName = row.configName
  form.configNameConfirm = ''
}
const confirmLoading = ref(false)
const handleSubmit = (): void => {
  formRef.value
    .validate()
    .then(() => {
      const data: AppConfigData = {
        id: form.id,
        configName: form.configName,
        configType: 1,
        status: 0
      }

      postSubmit(data)
    })
    .catch(() => {
      // ignore
    })
}
const postSubmit = (data: AppConfigData) => {
  confirmLoading.value = true
  addOrUpdate(data)
    .then(result => {
      if (result.code === 0) {
        message(t('tips.operateFailed'), { type: 'error' })
        return
      }
      message(t('tips.operateSuccess'), { type: 'success' })
      emit('submit')
      isShow.value = false
    })
    .finally(() => {
      confirmLoading.value = false
    })
}

defineExpose({
  showDelete
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="app-config-modal"
    width="450px"
    draggable
    destroy-on-close
    title="删除配置"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="app-config-modal-form"
      style="max-width: 350px; margin: 0 auto"
      label-width="auto"
    >
      <el-form-item
        label="配置名"
        prop="configName"
        required
      >
        <el-input
          v-model="form.configName"
          class="app-config-modal-form-config-name"
          style="width: 100%"
          maxlength="30"
          disabled
        />
      </el-form-item>

      <el-form-item
        label="确认配置名"
        prop="configName"
        required
      >
        <el-input
          v-model="form.configNameConfirm"
          class="app-config-modal-form-config-name"
          style="width: 100%"
          maxlength="30"
          placeholder="请确认要删除的配置名"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="isShow = false"
      />

      <CustomButton
        preset="confirm"
        :disabled="disabled"
        :loading="confirmLoading"
        @click="handleSubmit"
      />
    </template>
  </el-dialog>
</template>
