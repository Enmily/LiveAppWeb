<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { HANDLE_TYPES } from '@/constants/user'
import { UserListTableRow } from '@/views/user/list/types'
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
    { required: true, message: '请选择处理方式', trigger: 'change' }
  ],
  banTime: [
    { required: true, message: '请选择封禁到期时间', trigger: 'change' }
  ],
  banNum: [{ required: true, message: '请输入禁言时长', trigger: 'change' }]
}

const visible = ref(false)
const record = ref<UserListTableRow>(null)
const edit = (recordVal: UserListTableRow) => {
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
    title="详情"
    width="800px"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      label-width="130px"
      :rules="rules"
    >
      <el-form-item
        label="处理方式"
        prop="handleType"
      >
        <el-select
          v-model="formModel.handleType"
          placeholder="请选择处理方式"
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
        label="封禁到期时间"
        prop="banTime"
      >
        <el-date-picker
          v-model="formModel.banTime"
          type="datetime"
          placeholder="选择日期时间"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item
        v-if="formModel.handleType === 2"
        label="禁言时长（小时）"
        prop="banNum"
      >
        <el-input-number
          v-model="formModel.banNum"
          :min="0"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        关闭
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleSubmit(formRef)"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
