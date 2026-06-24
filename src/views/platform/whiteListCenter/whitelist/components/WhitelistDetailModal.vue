<script setup lang="ts">
import { getPageConfig } from '../pageConfig'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const { memberTableColumns } = getPageConfig()

const visible = defineModel<boolean>({ default: false })
const tableData = ref<Record<string, unknown>[]>([])
const selectedRows = ref<Record<string, unknown>[]>([])

const open = () => {
  tableData.value = []
  selectedRows.value = []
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
    :title="t('whiteListCenter.whitelist.detailTitle')"
    width="720px"
    destroy-on-close
  >
    <el-alert
      :title="t('whiteListCenter.whitelist.uiOnlyTip')"
      type="info"
      :closable="false"
      class="mb-4"
    />

    <PureTableBar
      :title="t('whiteListCenter.whitelist.memberList')"
      :columns="memberTableColumns"
    >
      <template #buttons>
        <CustomButton
          v-if="selectedRows.length"
          type="danger"
        >
          {{ t('whiteListCenter.whitelist.batchDeleteMember') }}
        </CustomButton>
      </template>

      <template #default="{ size, dynamicColumns }">
        <PureTable
          border
          row-key="userId"
          align-whole="center"
          :size="size"
          :data="tableData"
          :columns="dynamicColumns"
          @selection-change="rows => (selectedRows = rows)"
        >
          <template #operation>
            <CustomButton preset="delete" />
          </template>
        </PureTable>
      </template>
    </PureTableBar>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />
    </template>
  </el-dialog>
</template>
