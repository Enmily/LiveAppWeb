<script setup lang="ts">
import { addDictItem, editDictItem } from '@/api/system'
import { computed, ref } from 'vue'
import { ConfigStatus } from '@/constants/common'
import { DictItemRecord } from '../types'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const INIT_DATA = {
  id: '',
  itemText: '',
  itemTextEn: '',
  itemTextTr: '',
  itemValue: '',
  description: '',
  descriptionEn: '',
  descriptionTr: '',
  status: ConfigStatus.ON,
  sortOrder: 1
}

const props = defineProps<{
  dictId: string
}>()

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

// emits
const emit = defineEmits<{
  success: []
}>()

// form state
const formRef = ref()
const confirmLoading = ref(false)
const form = ref<DictItemRecord>(INIT_DATA)

const rules = ref({
  itemText: [
    {
      required: true,
      message: t('validator.required'),
      trigger: 'blur'
    }
  ],
  itemValue: [
    {
      required: true,
      message: t('validator.required'),
      trigger: 'blur'
    }
  ]
})

const isEdit = ref(false)

const title = computed(() => (isEdit.value ? t('title.edit') : t('title.add')))

const open = (record?: DictItemRecord) => {
  visible.value = true
  isEdit.value = !!record?.id
  form.value = { ...record, sortOrder: record?.sortOrder || 1 }
}

const close = () => {
  visible.value = false
  formRef.value?.resetFields()
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true
    form.value.dictId = props.dictId
    await (isEdit.value ? editDictItem(form.value) : addDictItem(form.value))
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
    width="700px"
    :close-on-click-modal="false"
    @close="close"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('dictManage.table.itemText')"
        prop="itemText"
      >
        <el-input
          v-model="form.itemText"
          :placeholder="t('placeholder.name')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.itemTextEn')"
        prop="itemTextEn"
      >
        <el-input
          v-model="form.itemTextEn"
          :placeholder="t('placeholder.nameEn')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.itemTextTr')"
        prop="itemTextTr"
      >
        <el-input
          v-model="form.itemTextTr"
          :placeholder="t('placeholder.nameTr')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.itemValue')"
        prop="itemValue"
      >
        <el-input
          v-model="form.itemValue"
          :placeholder="t('placeholder.value')"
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

      <el-form-item
        :label="t('dictManage.table.descriptionEn')"
        prop="descriptionEn"
      >
        <el-input
          v-model="form.descriptionEn"
          type="textarea"
          :rows="3"
          :placeholder="t('placeholder.descriptionEn')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.descriptionTr')"
        prop="descriptionTr"
      >
        <el-input
          v-model="form.descriptionTr"
          type="textarea"
          :rows="3"
          :placeholder="t('placeholder.descriptionTr')"
        />
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.order')"
        prop="sortOrder"
      >
        <el-input-number
          v-model="form.sortOrder"
          :min="1"
        />

        <span class="ml-2"> {{ t('placeholder.sortOrderTip') }}</span>
      </el-form-item>

      <el-form-item
        :label="t('dictManage.table.status')"
        prop="status"
      >
        <el-switch
          v-model="form.status"
          :active-value="ConfigStatus.ON"
          :inactive-value="ConfigStatus.OFF"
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
