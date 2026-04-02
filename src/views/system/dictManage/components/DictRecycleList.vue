<script setup lang="ts">
import { backDict, deleteDictPhysic, getDictDeleteList } from '@/api/system'
import type { DictRecord } from '../types'
import { ElMessageBox } from 'element-plus'
import { getDictRecycleBinPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

// v-model for visibility
const visible = defineModel<boolean>({ default: false })

// emits
const emit = defineEmits<{
  success: []
}>()

const { tableColumns } = getDictRecycleBinPageConfig()

const { tableData, loading, loadingConfig, headerCellStyle, onSearch } =
  useTable<any, DictRecord>({
    fetchApi: () =>
      getDictDeleteList().then(res => ({
        ...res,
        result: {
          pages: 1,
          records: res.result || [],
          total: res.result?.length || 0,
          pageSize: res.result?.length || 0
        }
      })),
    immediate: false,
    paginationConfig: {
      disabled: true
    }
  })

const open = () => {
  visible.value = true
  onSearch()
}

const close = () => {
  visible.value = false
}

const handleBack = async (id: string) => {
  ElMessageBox.confirm(
    t('dictManage.recycleBin.backConfirm'),
    t('common.warning'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning'
    }
  )
    .then(async () => {
      try {
        const res = await backDict({ id })

        if (res.success) {
          message(t('operation.success'), { type: 'success' })
          onSearch()
          emit('success')
        } else {
          message(t('operation.failed'), {
            type: 'warning'
          })
          console.error(res)
        }
      } catch (error) {
        message(t('operation.pleaseRetry'), { type: 'error' })
        console.error(error)
      }
    })
    .catch(() => {})
}

const handleDelete = async (id: string) => {
  ElMessageBox.confirm(
    t('dictManage.recycleBin.deletePhysicConfirm'),
    t('common.warning'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning',
      confirmButtonType: 'danger'
    }
  )
    .then(async () => {
      try {
        const res = await deleteDictPhysic({ id })

        if (res.success) {
          message(t('operation.success'), { type: 'success' })
          onSearch()
          emit('success')
        } else {
          message(t('operation.failed'), {
            type: 'warning'
          })
          console.error(res)
        }
      } catch (error) {
        message(t('operation.pleaseRetry'), { type: 'error' })
        console.error(error)
      }
    })
    .catch(() => {})
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('dictManage.recycleBin.title')"
    width="90%"
    :close-on-click-modal="false"
    @close="close"
  >
    <PureTableBar
      min-height="50vh"
      max-height="68vh"
      title=""
      :columns="tableColumns"
      @refresh="onSearch"
    >
      <template v-slot="{ size, dynamicColumns }">
        <PureTable
          align-whole="center"
          row-key="id"
          border
          :header-cell-style="headerCellStyle"
          :size="size"
          :data="tableData"
          :columns="dynamicColumns"
          :loading="loading"
          :loading-config="loadingConfig"
          label-width="auto"
        >
          <template #operation="{ row }">
            <el-space>
              <CustomButton
                scene="operation"
                type="primary"
                @click="handleBack(row.id)"
              >
                <IconifyIconOnline icon="ri:refresh-line" />
                {{ t('dictManage.recycleBin.back') }}
              </CustomButton>

              <CustomButton
                scene="operation"
                type="danger"
                @click="handleDelete(row.id)"
              >
                <IconifyIconOnline icon="ri:delete-bin-line" />
                {{ t('dictManage.recycleBin.deletePhysic') }}
              </CustomButton>
            </el-space>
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
