<script setup lang="ts">
import {
  type CreateRulePageParams,
  type RulePageRecord,
  RulePageStatusEnum,
  RulePageTypeEnum,
  type UpdateRulePageParams
} from '../types'
import { computed, nextTick, ref } from 'vue'
import { createRulePage, updateRulePage } from '@/api/lowcode/rulePage'
import { getPageTypeOptions, getStatusOptions } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
  cancel: []
}>()

interface RulePageForm {
  id?: string
  version?: number
  pageKey: string
  pageName: string
  pageType: RulePageTypeEnum
  status: RulePageStatusEnum
}

const createDefaultForm = (): RulePageForm => ({
  pageKey: '',
  pageName: '',
  pageType: RulePageTypeEnum.TEMPLATE_CONFIG,
  status: RulePageStatusEnum.DISABLED
})

const formRef = ref()
const confirmLoading = ref(false)
const isEdit = ref(false)
const form = ref<RulePageForm>(createDefaultForm())

const rules = {
  pageKey: [
    {
      required: true,
      message: t('lowcodeRulePage.validator.pageKeyRequired'),
      trigger: 'blur'
    },
    {
      max: 128,
      message: t('lowcodeRulePage.validator.pageKeyMaxLength'),
      trigger: 'blur'
    }
  ],
  pageName: [
    {
      required: true,
      message: t('lowcodeRulePage.validator.pageNameRequired'),
      trigger: 'blur'
    }
  ],
  pageType: [
    {
      required: true,
      message: t('lowcodeRulePage.validator.pageTypeRequired'),
      trigger: 'change'
    }
  ]
}

const title = computed(() =>
  isEdit.value
    ? t('lowcodeRulePage.pageModal.editTitle')
    : t('lowcodeRulePage.pageModal.addTitle')
)

const pageTypeOptions = getPageTypeOptions()
const statusOptions = getStatusOptions()

const open = (record?: RulePageRecord) => {
  visible.value = true
  isEdit.value = !!record?.id

  nextTick(() => {
    if (record) {
      form.value = {
        id: record.id,
        version: record.version,
        pageKey: record.pageKey,
        pageName: record.pageName,
        pageType: record.pageType,
        status: record.status
      }
    } else {
      form.value = createDefaultForm()
    }
    formRef.value?.clearValidate?.()
  })
}

const close = () => {
  visible.value = false
  form.value = createDefaultForm()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const submit = async () => {
  if (isEdit.value) {
    const payload: UpdateRulePageParams = {
      version: form.value.version ?? 0,
      pageKey: form.value.pageKey,
      pageName: form.value.pageName,
      pageType: form.value.pageType,
      status: form.value.status
    }

    return updateRulePage(form.value.id!, payload)
  }

  const payload: CreateRulePageParams = {
    pageKey: form.value.pageKey,
    pageName: form.value.pageName,
    pageType: form.value.pageType
  }

  return createRulePage(payload)
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const res = await submit()

    if (res.code === 0) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="520"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('lowcodeRulePage.pageModal.pageKey')"
        prop="pageKey"
      >
        <el-input
          v-model="form.pageKey"
          :placeholder="t('lowcodeRulePage.placeholders.pageKey')"
          maxlength="128"
          show-word-limit
        />
      </el-form-item>

      <el-form-item
        :label="t('lowcodeRulePage.pageModal.pageName')"
        prop="pageName"
      >
        <el-input
          v-model="form.pageName"
          :placeholder="t('lowcodeRulePage.placeholders.pageName')"
        />
      </el-form-item>

      <el-form-item
        :label="t('lowcodeRulePage.pageModal.pageType')"
        prop="pageType"
      >
        <el-select
          v-model="form.pageType"
          :placeholder="t('lowcodeRulePage.placeholders.pageType')"
          :disabled="isEdit"
          style="width: 100%"
        >
          <el-option
            v-for="option in pageTypeOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="isEdit"
        :label="t('lowcodeRulePage.pageModal.status')"
        prop="status"
      >
        <el-select
          v-model="form.status"
          :placeholder="t('lowcodeRulePage.placeholders.status')"
          style="width: 100%"
        >
          <el-option
            v-for="option in statusOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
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
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
