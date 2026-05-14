<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { addBigRWhitelist } from '@/api/platform/bigRWhitelist'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
  cancel: []
}>()

const formRef = ref()
const confirmLoading = ref(false)
const form = ref<{ idNum: string }>({ idNum: '' })

const rules = {
  idNum: [
    {
      required: true,
      message: t('bigRWhitelist.idNumRequired'),
      trigger: 'blur'
    },
    {
      pattern: /^[1-9]\d*$/,
      message: t('bigRWhitelist.idNumFormat'),
      trigger: 'blur'
    }
  ]
}

const title = computed(() => t('bigRWhitelist.addTitle'))

const resetForm = () => {
  form.value = { idNum: '' }
}

const open = () => {
  visible.value = true
  nextTick(() => {
    resetForm()
    formRef.value?.clearValidate?.()
  })
}

const close = () => {
  visible.value = false
  resetForm()
}

const handleCancel = () => {
  emit('cancel')
  close()
}

const isSuccessCode = (code: number) => code === 200 || code === 1

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    const idNum = Number(form.value.idNum)

    if (!Number.isFinite(idNum) || idNum <= 0) {
      return
    }
    confirmLoading.value = true
    const res = await addBigRWhitelist({ idNum })

    if (isSuccessCode(res.resultCode)) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (e) {
    console.error(e)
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
    width="480px"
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
        :label="t('bigRWhitelist.idNum')"
        prop="idNum"
      >
        <el-input
          v-model.trim="form.idNum"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          class="w-full"
          :placeholder="t('bigRWhitelist.idNumPlaceholder')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        scene="footer"
        @click="handleCancel"
      />

      <CustomButton
        preset="confirm"
        scene="footer"
        :loading="confirmLoading"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
