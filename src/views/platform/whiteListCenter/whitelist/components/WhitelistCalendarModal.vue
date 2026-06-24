<script setup lang="ts">
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const open = () => {
  visible.value = true
}

const close = () => {
  visible.value = false
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('whiteListCenter.whitelist.calendarTitle')"
    width="480px"
    destroy-on-close
  >
    <el-alert
      :title="t('whiteListCenter.whitelist.uiOnlyTip')"
      type="info"
      :closable="false"
      class="mb-4"
    />

    <el-calendar />

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />
    </template>
  </el-dialog>
</template>
