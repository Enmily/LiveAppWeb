<script setup lang="ts">
import type { AppConfigData, AppConfigRow } from '@/types/appConfig'
import { computed, ref } from 'vue'
import { addOrUpdate } from '@/api/appConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AppConfigModal'
})

const emit = defineEmits(['submit'])
const disabled = ref(true)

const defaultForm = (): AppConfigData => ({
  id: '',
  configName: '',
  configDesc: '',
  configValue: '',
  // configValueTr: undefined,
  // configValueAr: undefined,
  configType: 1,
  status: 1
})

const formRef = ref<ElFormInstance>()

const form = ref(defaultForm())
const isShow = ref(false)
const isEdit = ref(false)

const rules: ElFormRules = {
  configName: [
    {
      required: true,
      message: '请输入配置名',
      trigger: 'blur'
    }
  ],
  configDesc: [
    {
      required: true,
      message: '请输入描述',
      trigger: 'blur'
    }
  ],
  type: [
    {
      required: true,
      message: '请输入类型',
      trigger: 'blur'
    }
  ],
  configValue: [
    {
      required: true,
      message: '请输入值',
      trigger: 'blur'
    }
  ]
  // configValueTr: [
  //   {
  //     required: false,
  //     message: '请输入值',
  //     trigger: 'blur'
  //   }
  // ],
  // configValueAr: [
  //   {
  //     required: false,
  //     message: '请输入值',
  //     trigger: 'blur'
  //   }
  // ]
}

const title = computed(() => `${isEdit.value ? '编辑 ' : '添加 '}App 配置`)
const reset = () => {
  form.value = defaultForm()

  isShow.value = true
  isEdit.value = false
  disabled.value = false
}
const showAdd = () => {
  reset()
}
const showEdit = (row: AppConfigRow) => {
  reset()
  isEdit.value = true
  disabled.value = true

  // 必填且键名一致
  for (const key in form.value) {
    if (['configName', 'type'].includes(key)) {
      form.value[key] = row[key]
      continue
    }
  }

  form.value.id = row.id
  form.value.configDesc = row.description
  form.value.configValue =
    typeof row.value !== 'string' ? row.value.toString() : row.value
  // form.value.configValueTr = row.valueTr
  // form.value.configValueAr = row.valueAr
}

const confirmLoading = ref(false)
const handleSubmit = (): void => {
  formRef.value
    .validate()
    .then(() => {
      const data: AppConfigData = {
        id: form.value.id,
        configName: form.value.configName,
        configDesc: form.value.configDesc,
        configValue: form.value.configValue,
        // configValueTr: form.value.configValueTr,
        // configValueAr: form.value.configValueAr,
        configType: 1,
        status: 1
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
  showAdd,
  showEdit
})
</script>

<template>
  <el-dialog
    v-model="isShow"
    class="app-config-modal"
    width="45%"
    draggable
    destroy-on-close
    :title="title"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      class="app-config-modal-form"
      style="max-width: 600px; margin: 0 auto"
      label-width="auto"
    >
      <el-form-item
        label="配置名"
        prop="configName"
      >
        <el-input
          v-model="form.configName"
          class="app-config-modal-form-config-name"
          maxlength="40"
          placeholder="请输入配置名"
          show-word-limit
          :disabled="disabled"
        />
      </el-form-item>

      <el-form-item
        label="描述"
        prop="configDesc"
      >
        <el-input
          v-model="form.configDesc"
          class="app-config-modal-form-config-desc"
          style="width: 100%"
          placeholder="请输入描述"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        label="值"
        prop="configValue"
      >
        <el-input
          v-model="form.configValue"
          class="app-config-modal-form-config-value"
          style="width: 100%"
          placeholder="请输入值"
          type="textarea"
          autosize
        />
      </el-form-item>

      <!-- <el-form-item
        label="值（土语）"
        prop="configValueTr"
      >
        <el-input
          v-model="form.configValueTr"
          class="app-config-modal-form-config-value-tr"
          style="width: 100%"
          placeholder="请输入值"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item>

      <el-form-item
        label="值（阿语）"
        prop="configValueAr"
      >
        <el-input
          v-model="form.configValueAr"
          class="app-config-modal-form-config-value-ar"
          style="width: 100%"
          placeholder="请输入值"
          :step="1"
          :step-strictly="true"
        />
      </el-form-item> -->
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="isShow = false"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleSubmit"
      />
    </template>
  </el-dialog>
</template>
