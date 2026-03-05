<script setup lang="ts">
import { computed, inject, reactive, ref } from 'vue'
import { updateBasicCountryCode } from '@/api/userList'

import CountryCascader from '@/components/common/CountryCascader.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import { COUNTRY_OPTIONS } from '@/constants/common'
import { NewUserListTableRow } from '@/views/user/list/types'

const record = ref<NewUserListTableRow>()
const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref()
const selectedCountries = ref<string[][]>([])

const formModel = reactive({
  basicCountryCode: ''
})

const formRules = {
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

const edit = (recordVal: NewUserListTableRow) => {
  record.value = recordVal
  formModel.basicCountryCode = ''
  selectedCountries.value = []
  visible.value = true
}

const handleCountryChange = (vals: string[]) => {
  const lastPath = selectedCountries.value?.[selectedCountries.value.length - 1]

  if (!lastPath || lastPath.length === 0) {
    formModel.basicCountryCode = ''
    selectedCountries.value = []
    return
  }

  selectedCountries.value = [lastPath]

  formModel.basicCountryCode = lastPath[lastPath.length - 1] || vals?.[0] || ''
  formRef.value?.validateField('basicCountryCode')
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

const handleOk = async () => {
  try {
    await formRef.value.validate()

    confirmLoading.value = true

    const params = {
      idNums: [record.value?.idNum],
      basicCountryCode: formModel.basicCountryCode
    }

    const res = await updateBasicCountryCode(params)

    if (res.success) {
      message(t('userList.messages.updateSuccess'), { type: 'success' })
      handleCancel()
      await handleFetchData?.()
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('userList.messages.updateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({
  edit
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.dialog.updateBasicCountryCodeTitle')"
    width="500px"
    :close-on-click-modal="false"
    :before-close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="120px"
    >
      <el-form-item :label="t('userList.columns.userId')">
        <el-input
          v-model="record.idNum"
          disabled
        />
      </el-form-item>

      <el-form-item :label="t('userList.form.oldBasicCountryCode')">
        <el-input
          v-model="record.basicCountryCode"
          disabled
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
