<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { HANDLE_TYPES } from '@/constants/user'
import { NewUserListTableRow } from '@/views/user/list/types'
import { editUserContraband } from '@/api/userList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const formRef = ref()
const formModel = reactive({
  handleType: null,
  banTime: '',
  banNum: null
})
const confirmLoading = ref(false)
const rules = {
  handleType: [
    {
      required: true,
      message: t('userList.messages.pleaseSelectHandleType'),
      trigger: 'change'
    }
  ],
  banTime: [
    {
      required: true,
      message: t('userList.messages.pleaseSelectBanTime'),
      trigger: 'change'
    }
  ],
  banNum: [
    {
      required: true,
      message: t('userList.messages.pleaseInputBanNum'),
      trigger: 'change'
    }
  ]
}

const visible = ref(false)
const record = ref<NewUserListTableRow>(null)
const edit = (recordVal: NewUserListTableRow) => {
  record.value = recordVal
  formModel.handleType = null
  visible.value = true
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

const handleSubmit = async (formEl: ElFormInstance) => {
  if (!formEl) {
    return
  }
  try {
    await formEl.validate()

    confirmLoading.value = true
    const params = {
      ...record.value,
      ...formModel,
      id: '',
      userId: record.value?.id
    }

    const res = await editUserContraband(params)

    if (res.success) {
      message(t('tips.operateSuccess'), { type: 'success' })
      handleCancel()
      await handleFetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    visible.value = false
    confirmLoading.value = false
  }
}

const changeSite = (val: number) => {
  formModel.handleType = val
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

defineExpose({ edit })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.buttons.handle')"
    top="15%"
    width="500px"
    draggable
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="rules"
    >
      <el-form-item
        :label="t('userList.form.handleType')"
        prop="handleType"
      >
        <el-select
          v-model="formModel.handleType"
          :placeholder="t('userList.messages.pleaseSelectHandleType')"
          @change="changeSite"
        >
          <el-option
            v-for="item in HANDLE_TYPES"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="formModel.handleType === 6"
        :label="t('userList.form.banTime')"
        prop="banTime"
      >
        <el-date-picker
          v-model="formModel.banTime"
          type="datetime"
          :placeholder="t('userList.form.banTimePlaceholder')"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item
        v-if="formModel.handleType === 2"
        :label="t('userList.form.banNum')"
        prop="banNum"
      >
        <el-input-number
          v-model="formModel.banNum"
          :min="0"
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
        @click="handleSubmit(formRef)"
      />
    </template>
  </el-dialog>
</template>
