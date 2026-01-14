<script setup lang="ts">
import { type FormInstance, type FormRules } from 'element-plus'
import { addWhiteList } from '@/api/game/gameWhiteList'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameWhiteListModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const formRef = ref<FormInstance>()

const initFormData = {
  id: ''
}
// 表单数据
const formData = ref({
  ...initFormData
})

const rules: FormRules = {
  id: [
    {
      required: true,
      message: t('validator.required'),
      trigger: 'blur'
    }
  ]
}

const resetForm = () => {
  formRef.value?.resetFields()
  formData.value = {
    ...initFormData
  }
}

const open = () => {
  visible.value = true
}

const close = () => {
  resetForm()
  visible.value = false
}

const handleConfirm = async () => {
  if (!formRef.value) {
    return
  }
  try {
    await formRef.value.validate()
  } catch (error) {
    return
  }

  try {
    loading.value = true
    const res = await addWhiteList({
      ...formData.value
    })

    if (res.resultCode === 1) {
      message(t('tips.operateSuccess'), {
        type: 'success'
      })
      close()
      emits('confirm')
    } else {
      console.error(res.message)
      message(t('tips.operateFailed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="500px"
    :title="t('buttons.add')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="left"
    >
      <el-form-item
        :label="t('common.userId')"
        prop="id"
      >
        <el-input
          v-model="formData.id"
          :placeholder="t('common.userId')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">
        {{ t('buttons.close') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
