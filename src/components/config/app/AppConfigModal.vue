<script setup lang="ts">
import type { AppConfigData, AppConfigRow } from '@/types/appConfig'
import { computed, ref } from 'vue'
import { addOrUpdate } from '@/api/appConfig'
import { message } from '@/utils/message'
import ImageUpload from '@/components/common/ImageUpload.vue'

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

const isImage = computed(() => {
  const name = form.value.configName.toUpperCase()
  return (
    name.includes('IMAGE') ||
    name.includes('URL') ||
    name.includes('BG') ||
    name.includes('ICON')
  )
})

const isSwitch = computed(() => {
  const name = form.value.configName.toUpperCase()
  return (
    name.includes('SUPPORT') ||
    name.includes('ENABLE') ||
    name.includes('IMMERSIVE') ||
    name.includes('OPEN') ||
    name.includes('SWITCH')
  )
})

const switchValue = computed({
  get: () => form.value.configValue === '1' || form.value.configValue === 'true',
  set: val => {
    form.value.configValue = val ? '1' : '0'
  }
})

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

const handleSubmit = (): void => {
  formRef.value
    .validate()
    .then(() => {
      // 提交逻辑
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

      // 发送请求
      postSubmit(data)
    })
    .catch(() => {
      // ignore
    })
}
const postSubmit = (data: AppConfigData) => {
  addOrUpdate(data).then(result => {
    if (result.code === 0) {
      message('提交失败', { type: 'error' })
      return
    }
    message('提交成功', { type: 'success' })
    emit('submit')
    isShow.value = false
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
          maxlength="30"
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
        <ImageUpload
          v-if="isImage"
          v-model="form.configValue"
          label=""
        />
        <el-switch
          v-else-if="isSwitch"
          v-model="switchValue"
          active-text="开启"
          inactive-text="关闭"
          inline-prompt
        />
        <el-input
          v-else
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
      <el-button
        type="info"
        @click="isShow = false"
      >
        关闭
      </el-button>

      <el-button
        type="primary"
        @click="handleSubmit"
      >
        提交
      </el-button>
    </template>
  </el-dialog>
</template>
