<script setup lang="ts">
import { downloadBlob } from '@kiti/utils'
import { downloadTemplate } from '@/api/wallet/goldTransactionTask'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const visible = ref(false)

const open = () => {
  visible.value = true
}

const handleTemplateDownload = async currencyType => {
  try {
    const res: any = await downloadTemplate({
      currencyType
    })

    let filename = t('goldTransactionTask.goldTransactionRecordXlsx') + '.xlsx'

    if (currencyType === 2) {
      filename = t('goldTransactionTask.integralTransactionRecord') + '.xlsx'
    } else if (currencyType === 3) {
      filename = t('goldTransactionTask.coinTransactionRecord') + '.xlsx'
    } else if (currencyType === 4) {
      filename = t('goldTransactionTask.gameCoinTransactionRecord') + '.xlsx'
    } else if (currencyType === 5) {
      filename = t('goldTransactionTask.svipPointTransactionRecord') + '.xlsx'
    }
    downloadBlob(res, filename)
    visible.value = false
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const handleClose = () => {
  visible.value = false
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="400px"
    draggable
    :title="$t('goldTransactionTask.templateDownload')"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="batch-upload-container flex flex-col gap-2">
      <CustomButton
        class="ml-3!"
        scene="toolbar"
        @click="handleTemplateDownload(1)"
      >
        {{ t('goldTransactionTask.goldTemplate') }}
      </CustomButton>

      <CustomButton
        scene="toolbar"
        @click="handleTemplateDownload(2)"
      >
        {{ t('goldTransactionTask.integralTemplate') }}
      </CustomButton>

      <CustomButton
        scene="toolbar"
        @click="handleTemplateDownload(3)"
      >
        {{ t('goldTransactionTask.coinTemplate') }}
      </CustomButton>

      <CustomButton
        scene="toolbar"
        @click="handleTemplateDownload(4)"
      >
        {{ t('goldTransactionTask.gameCoinTemplate') }}
      </CustomButton>

      <CustomButton
        scene="toolbar"
        @click="handleTemplateDownload(5)"
      >
        {{ t('goldTransactionTask.svipPointTemplate') }}
      </CustomButton>
    </div>
  </el-dialog>
</template>
