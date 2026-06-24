<script setup lang="ts">
import { computed, ref } from 'vue'
import { t } from '@/plugins/i18n'

import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import CountryCascader from '@/components/common/CountryCascader.vue'

const visible = defineModel<boolean>({ default: false })
const emit = defineEmits<{ ok: [] }>()

const isEdit = ref(false)
const formRef = ref()
const countryGroups = ref<string[][]>([])

const form = ref({
  whitelistName: '',
  description: ''
})

const title = computed(() =>
  isEdit.value
    ? t('whiteListCenter.whitelist.editTitle')
    : t('whiteListCenter.whitelist.addTitle')
)

const resetForm = () => {
  form.value = { whitelistName: '', description: '' }
  countryGroups.value = []
  isEdit.value = false
}

const open = (edit = false) => {
  resetForm()
  isEdit.value = edit
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleOk = () => {
  visible.value = false
  emit('ok')
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="520px"
    destroy-on-close
    @close="resetForm"
  >
    <el-alert
      :title="t('whiteListCenter.whitelist.uiOnlyTip')"
      type="info"
      :closable="false"
      class="mb-4"
    />

    <el-form
      ref="formRef"
      :model="form"
      label-width="100px"
    >
      <el-form-item
        :label="t('whiteListCenter.whitelist.editModal.whitelistName')"
      >
        <el-input
          v-model="form.whitelistName"
          :placeholder="
            t('whiteListCenter.whitelist.editModal.placeholders.whitelistName')
          "
        />
      </el-form-item>

      <CountryCascader
        v-model="countryGroups"
        :options="COUNTRY_OPTIONS_WITHOUT_ALL"
        :label="t('whiteListCenter.whitelist.editModal.country')"
        item-style="width: 100%"
      />

      <el-form-item
        :label="t('whiteListCenter.whitelist.editModal.description')"
      >
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          :placeholder="
            t('whiteListCenter.whitelist.editModal.placeholders.description')
          "
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        preset="confirm"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
