<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { UserListTableRow } from '@/views/user/list/types'
import { editSex } from '@/api/userList'
import { message } from '@/utils/message'

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const userInfo = ref<UserListTableRow>()

const formModel = reactive({
  sex: '' as string
})

const formRules: ElFormRules = {
  sex: [{ required: true, message: '请选择性别', trigger: 'change' }]
}

const open = (record: UserListTableRow) => {
  userInfo.value = { ...record }
  formModel.sex = record.sex?.toString() || ''
  visible.value = true
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()

    const params = {
      ...userInfo.value,
      sex: formModel.sex
    }

    confirmLoading.value = true
    const res = await editSex(params)

    if (res.success) {
      message('性别修改成功', { type: 'success' })
      handleCancel()
      await handleFetchData()
    } else {
      message('性别修改失败', { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message('操作失败', { type: 'error' })
  } finally {
    confirmLoading.value = false
    visible.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="修改用户性别"
    width="600px"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="100px"
      class="gender-form"
    >
      <el-form-item
        label="选择性别"
        prop="sex"
      >
        <el-select
          v-model="formModel.sex"
          placeholder="请选择"
        >
          <el-option
            label="女"
            value="0"
          />

          <el-option
            label="男"
            value="1"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="info"
          @click="handleCancel"
        >
          关闭
        </el-button>

        <el-button
          type="primary"
          :loading="confirmLoading"
          @click="handleOk"
        >
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
