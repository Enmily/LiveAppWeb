<script setup lang="ts">
import { inject, reactive, ref } from 'vue'
import { addExemptionTimes } from '@/api/userList'
import { message } from '@/utils/message'

const record = ref<any>({})
const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()

// 表单数据
const formModel = reactive({
  times: 2
})

const formRules: ElFormRules = {
  times: [{ required: true, message: '请输入次数', trigger: 'change' }]
}

const edit = recordVal => {
  record.value = recordVal
  Object.assign(formModel, {
    times: recordVal.times || 2
  })
  visible.value = true
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

const handleOk = async (formEl: ElFormInstance) => {
  if (!formEl) {
    return
  }

  try {
    await formRef.value.validate()

    confirmLoading.value = true

    const params = {
      times: formModel.times,
      phone: record.value.mobile
    }

    const res = await addExemptionTimes(params)

    if (res.success) {
      message('操作成功', { type: 'success' })
      await handleFetchData()
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message('操作失败', { type: 'error' })
  } finally {
    visible.value = false
    confirmLoading.value = false
  }
}

defineExpose({ edit })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="配置豁免"
    width="800px"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      label-width="120px"
      :rules="formRules"
    >
      <el-form-item
        label="次数"
        prop="times"
      >
        <el-input-number
          v-model="formModel.times"
          :step="1"
          :min="1"
          :max="10"
          :precision="0"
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
        @click="handleOk(formRef)"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
