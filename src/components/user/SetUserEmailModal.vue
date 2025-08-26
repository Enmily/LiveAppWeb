<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { UserListTableRow } from '@/views/user/list/types'
import { message } from '@/utils/message'
import { updateEmail } from '@/api/userList'

const visible = ref(false)
const confirmLoading = ref(false)
const userInfo = ref<UserListTableRow>()
const originEmail = ref('')

const formModel = reactive({
  newEmail: null
})

const formRef = ref<ElFormInstance>()
const formRules: ElFormRules = {
  newEmail: [
    { required: true, message: '请输入新账号ID', trigger: 'change' },
    { type: 'number', message: '只能输出数字' }
  ]
}

const open = (record: UserListTableRow) => {
  userInfo.value = { ...record }
  originEmail.value = `${record?.idNum || '-'}`
  visible.value = true
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleFetchData = inject('fetchData', () => {})

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()

    const params = {
      sourceIdNum: userInfo.value.idNum,
      targetIdNum: Number(formModel.newEmail)
    }

    confirmLoading.value = true

    const res = await updateEmail(params)

    if (res.success) {
      message('修改成功', { type: 'success' })
      handleCancel()
      await handleFetchData()
    } else {
      message('修改失败', { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message('修改失败', { type: 'error' })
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
    title="修改邮箱"
    width="600px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="100px"
      class="gender-form"
    >
      <el-form-item label="旧账号ID">
        {{ originEmail }}
      </el-form-item>

      <el-form-item
        label="新账号ID"
        prop="newEmail"
      >
        <el-input
          v-model.number="formModel.newEmail"
          placeholder="请输入新账号ID"
        />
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
