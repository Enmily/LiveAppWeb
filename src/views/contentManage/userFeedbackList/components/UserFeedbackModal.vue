<script setup lang="ts">
import { getHandleFlagOptions, getNewFeedbackType } from '../pageConfig'
import { nextTick, ref } from 'vue'
import { EditParamsType } from '../types'
import { editFeedbackApi } from '@/api/contentMange/userFeedbackList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = ref(false)
const formRef = ref<ElFormInstance>()
const confirmLoading = ref(false)

const formModel = ref<EditParamsType>({
  feedbackType: null,
  content: null,
  contactWay: null,
  handleTime: null,
  handleFlag: null,
  handleContent: null
})

const formRules: ElFormRules = {
  content: [
    {
      required: true,
      message: t('userFeedbackList.contentRequired'),
      trigger: 'blur'
    }
  ],
  handleFlag: [
    {
      required: true,
      message: t('userFeedbackList.handleFlagRequired'),
      trigger: 'blur'
    }
  ]
}

const editFeedback = row => {
  formRef.value?.resetFields()
  visible.value = true
  nextTick(() => {
    formModel.value = {
      ...row
    }
  })
}

const props = defineProps<{
  fetchData: () => void
}>()

const close = () => {
  nextTick(() => {
    formRef.value?.resetFields()
    visible.value = false
  })
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  confirmLoading.value = true

  try {
    const editFormData = {
      ...formModel.value
    }

    const res = await editFeedbackApi(editFormData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await props.fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ editFeedback })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('buttons.edit')"
    :width="900"
    :close-on-click-modal="false"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="200px"
    >
      <el-form-item
        :label="t('userFeedbackList.feedbackTypeLabel')"
        prop="feedbackType"
      >
        <el-select
          v-model="formModel.feedbackType"
          disabled
        >
          <el-option
            v-for="item in getNewFeedbackType()"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('userFeedbackList.contentLabel')"
        prop="content"
      >
        <el-input
          v-model="formModel.content"
          disabled
        />
      </el-form-item>

      <el-form-item
        :label="t('userFeedbackList.contactWay')"
        prop="contactWay"
      >
        <el-input
          v-model="formModel.contactWay"
          disabled
        />
      </el-form-item>

      <!-- 处理时间 -->
      <el-form-item
        :label="t('userFeedbackList.handleTime')"
        prop="handleTime"
      >
        <el-date-picker
          v-model="formModel.handleTime"
          type="datetime"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          :placeholder="t('userFeedbackList.selectTime')"
        />
      </el-form-item>

      <el-form-item
        :label="t('userFeedbackList.handleResult')"
        prop="handleFlag"
      >
        <el-select v-model="formModel.handleFlag">
          <el-option
            v-for="item in getHandleFlagOptions()"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('userFeedbackList.contentLabel')"
        prop="handleContent"
      >
        <el-input
          v-model="formModel.handleContent"
          type="textarea"
          :disabled="!formModel.idNum"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        {{ t('buttons.close') }}
      </el-button>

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
