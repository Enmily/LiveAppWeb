<script setup lang="ts">
import { DictForm, DictRecord } from '../types'
import { addDict, editDict } from '@/api/system'
import { computed, nextTick, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

// emits
const emit = defineEmits<{
  success: []
}>()

// form state
const formRef = ref()
const confirmLoading = ref(false)
const form = ref<DictForm>({
  dictName: '',
  dictCode: '',
  description: ''
})

const title = computed(() => (isEdit.value ? t('title.edit') : t('title.add')))

const rules = ref({
  dictName: [
    {
      required: true,
      message: t('validator.dictNameIsRequired'),
      trigger: 'blur'
    }
  ],
  dictCode: [
    {
      required: true,
      message: t('validator.dictCodeIsRequired'),
      trigger: 'blur'
    }
  ]
})

const isEdit = ref(false)

const open = (record?: DictRecord) => {
  visible.value = true
  isEdit.value = !!record?.id

  nextTick(() => {
    if (record) {
      form.value = { ...record }
    } else {
      resetForm()
    }
  })
}

const resetForm = () => {
  form.value = {
    dictName: '',
    dictCode: '',
    description: ''
  }
}

const close = () => {
  visible.value = false
  resetForm()
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    await (isEdit.value ? editDict(form.value) : addDict(form.value))

    message(t('operation.success'), {
      type: 'success'
    })
    emit('success')
    close()
  } catch (error) {
    console.error(error)
    message(t('operation.pleaseRetry'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="500px"
    :close-on-click-modal="false"
    @close="close"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item
        :label="t('dictManage.table.dictName')"
        prop="dictName"
      >
        <el-input
          v-model="form.dictName"
          :placeholder="t('placeholder.dictName')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.dictCode')"
        prop="dictCode"
      >
        <el-input
          v-model="form.dictCode"
          :placeholder="t('placeholder.dictCode')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.description')"
        prop="description"
      >
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          :placeholder="t('placeholder.description')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="close">
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.submit') }}
      </el-button>
    </template>
  </el-dialog>
</template>
