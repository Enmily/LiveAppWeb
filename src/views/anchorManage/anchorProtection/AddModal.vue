<script setup lang="ts">
import {
  addProtectRank,
  searchAnchorRegion
} from '@/api/anchorManage/anchorProtection'
import { computed, ref } from 'vue'
import { REGIONS } from '@/constants/common'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'AddModal'
})

const emit = defineEmits<{
  finish: []
}>()

const visible = ref(false)
const loading = ref(false)
const formData = ref({
  protectType: 'prime',
  anchorIdNum: undefined,
  region: ''
})

const protectTypeErrorTips = ref('')
const errorTips = ref('')

const handleChange = (e: InputEvent) => {
  const val: string = (e.target as HTMLInputElement).value

  if (!val) {
    formData.value.region = ''
    return
  }

  loading.value = true
  searchAnchorRegion(+val)
    .then(code => {
      formData.value.region = ''
      if (code) {
        const c = code === 'ME' ? 'AR' : code

        errorTips.value = ''
        formData.value.region = c
      } else {
        errorTips.value = t('tips.notExist')
      }
    })
    .catch(err => {
      formData.value.region = ''
      console.error(err)
      errorTips.value = t('tips.notExist')
    })
    .finally(() => {
      formData.value.protectType = formData.value.region
        ? formData.value.region === 'AR'
          ? null
          : 'prime'
        : null
      loading.value = false
    })
}

const submitting = ref(false)
const submit = async () => {
  if (submitting.value || loading.value || !formData.value.region) {
    return
  }

  if (!formData.value.protectType) {
    protectTypeErrorTips.value = t('tips.pleaseSelectProtectType')
    return
  }

  protectTypeErrorTips.value = ''
  submitting.value = true
  try {
    const res = await addProtectRank(formData.value)

    if (res.resultCode !== 1) {
      message(res.message || t('submit.failed'), { type: 'error' })
      return
    }

    message(t('tips.operateSuccess'), { type: 'success' })
    emit('finish')
    visible.value = false
  } catch (err) {
    console.error(err)
    message(t('submit.failed'), { type: 'error' })
  } finally {
    submitting.value = false
  }
}

const handleProtectTypeChange = () => {
  if (formData.value.protectType) {
    protectTypeErrorTips.value = ''
  }
}

const protectTypeOptions = computed(() => {
  const options = []

  if (formData.value.region) {
    options.push({ label: 'Prime', value: 'prime' })
  }
  if (formData.value.region === 'AR') {
    options.push({ label: 'Star', value: 'star' })
  }
  return options
})

defineExpose({
  show: () => {
    visible.value = true
    formData.value = {
      protectType: null,
      anchorIdNum: undefined,
      region: ''
    }
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('buttons.add')"
    class="app-anchor-protection-modal"
    width="30%"
    draggable
    destroy-on-close
  >
    <el-form
      class="add-anchor-protection-form p-3"
      label-width="auto"
    >
      <el-form-item
        :label="t('common.anchorId')"
        :error="errorTips"
        required
      >
        <el-input
          v-model="formData.anchorIdNum"
          v-optimize="{
            event: 'input',
            debounce: 1000,
            fn: handleChange
          }"
        />
      </el-form-item>

      <el-form-item :label="t('common.regions')">
        <el-select
          v-model="formData.region"
          v-loading="loading"
          :options="REGIONS"
          disabled
        />
      </el-form-item>

      <el-form-item
        required
        :error="protectTypeErrorTips"
        :label="t('common.protectType')"
      >
        <el-select
          v-model="formData.protectType"
          :options="protectTypeOptions"
          @change="handleProtectTypeChange"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        type="primary"
        :loading="submitting"
        @click="submit"
      >
        {{ t('buttons.submit') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
