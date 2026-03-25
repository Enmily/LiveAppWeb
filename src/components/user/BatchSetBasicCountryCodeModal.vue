<script setup lang="ts">
import { computed, inject, reactive, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { updateBasicCountryCode } from '@/api/userList'

import { COUNTRY_OPTIONS } from '@/constants/common'

import CountryCascader from '@/components/common/CountryCascader.vue'

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const selectedCountries = ref<string[][]>([])
const failedIds = ref<string[]>([])

const formModel = reactive({
  userIdsText: '',
  basicCountryCode: ''
})

const rules: ElFormRules = {
  userIdsText: [
    {
      required: true,
      message: t('userList.form.batchUserIds'),
      trigger: 'blur'
    }
  ],
  basicCountryCode: [
    {
      required: true,
      message: t('userList.form.basicCountryCode.required'),
      trigger: 'change'
    }
  ]
}

const filteredOptions = computed(() =>
  COUNTRY_OPTIONS.filter(item => item.value !== 'OTHER' && item.value !== 'ALL')
)

const open = () => {
  visible.value = true
  confirmLoading.value = false
  failedIds.value = []
  formModel.userIdsText = ''
  formModel.basicCountryCode = ''
  selectedCountries.value = []
}

const handleCancel = () => {
  visible.value = false
}

const parseIds = (txt: string) => {
  const parts = txt
    .replace(/\r/g, '\n')
    .split(/\n|,|;|\s+/)
    .map(s => s.trim())
    .filter(Boolean)

  // 去重
  return Array.from(new Set(parts))
}

const handleCountryChange = () => {
  const lastPath = selectedCountries.value?.[selectedCountries.value.length - 1]

  if (!lastPath || lastPath.length === 0) {
    formModel.basicCountryCode = ''
    selectedCountries.value = []
    return
  }
  // 保留最后一次选择的完整路径，实现单选
  selectedCountries.value = [lastPath]
  formModel.basicCountryCode = lastPath[lastPath.length - 1]
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    const idNums = parseIds(formModel.userIdsText)

    if (idNums.length === 0) {
      message(t('userList.form.batchUserIds'), { type: 'warning' })
      return
    }

    confirmLoading.value = true
    failedIds.value = []

    const res = await updateBasicCountryCode({
      idNums,
      basicCountryCode: formModel.basicCountryCode
    })

    if (res.success) {
      message(t('userList.messages.updateSuccess'), { type: 'success' })
      visible.value = false
      await handleFetchData?.()
    } else {
      // 如果后端返回失败 ID 列表，则展示
      const results = (res?.result as any) || {}
      const list = results.failedIds || results.failIds || []

      if (Array.isArray(list) && list.length > 0) {
        failedIds.value = list
      }
      message(res.message || t('userList.messages.updateFailed'), {
        type: 'error'
      })
    }
  } catch (e) {
    console.error(e)
    message(t('userList.messages.updateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.dialog.batchUpdateBasicCountryCodeTitle')"
    width="640px"
    :close-on-click-modal="false"
    :before-close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="rules"
      label-width="140px"
    >
      <el-form-item
        :label="t('userList.form.batchUserIds')"
        prop="userIdsText"
      >
        <el-input
          v-model="formModel.userIdsText"
          type="textarea"
          :rows="8"
          :placeholder="t('userList.form.batchUserIdsPlaceholder')"
          clearable
        />
      </el-form-item>

      <CountryCascader
        v-model="selectedCountries"
        :label="t('userList.form.newBasicCountryCode')"
        prop="basicCountryCode"
        :required="true"
        :maxTags="1"
        :placeholder="t('userList.form.basicCountryCodePlaceholder')"
        :options="filteredOptions"
        @change="handleCountryChange"
      />

      <el-form-item
        v-if="failedIds.length > 0"
        :label="t('userList.form.failedIds')"
      >
        <el-input
          :model-value="failedIds.join('\\n')"
          type="textarea"
          :rows="6"
          readonly
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">{{ t('buttons.cancel') }}</el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
