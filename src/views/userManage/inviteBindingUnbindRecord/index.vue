<script setup lang="ts">
import type {
  InviteBindingUnbindHistoryPageRequest,
  InviteBindingUnbindHistoryRecord,
  InviteBindingUnbindHistorySearchParams,
  UnbindInviteBindingRequest
} from './types'
import { computed, reactive, ref } from 'vue'
import {
  getInviteBindingUnbindHistoryPage,
  unbindInviteBinding
} from '@/api/userManage/inviteBindingUnbindRecord'
import { ElMessageBox } from 'element-plus'
import type { PaginationProps } from '@pureadmin/table'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'InviteBindingUnbindRecord'
})

const { searchColumns, tableColumns } = getPageConfig()

const defaultSearchForm = (): InviteBindingUnbindHistorySearchParams => ({
  inviterIdNum: '',
  inviteeIdNum: '',
  operatorName: ''
})

const searchForm =
  ref<InviteBindingUnbindHistorySearchParams>(defaultSearchForm())

const normalizeIdNum = (value?: number | string) => {
  if (value === null || value === undefined || value === '') {
    return undefined
  }
  const idNum = Number(value)

  return Number.isFinite(idNum) ? idNum : undefined
}

const transformParams = (
  params: InviteBindingUnbindHistorySearchParams,
  pagination?: PaginationProps
): InviteBindingUnbindHistoryPageRequest => ({
  pageNo: pagination?.currentPage ?? 1,
  pageSize: pagination?.pageSize ?? 10,
  inviterIdNum: normalizeIdNum(params.inviterIdNum),
  inviteeIdNum: normalizeIdNum(params.inviteeIdNum),
  operatorName: params.operatorName?.trim()
})

const {
  tableData,
  pagination,
  loading,
  loadingConfig,
  headerCellStyle,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable<
  InviteBindingUnbindHistorySearchParams,
  InviteBindingUnbindHistoryRecord
>({
  searchParams: searchForm,
  fetchApi: getInviteBindingUnbindHistoryPage,
  transformParams,
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

const unbindDialogVisible = ref(false)
const unbindSubmitting = ref(false)
const unbindFormRef = ref<ElFormInstance>()
const unbindForm = reactive<UnbindInviteBindingRequest>({
  inviterIdNum: undefined,
  inviteeIdNum: undefined
})

const unbindRules = computed<ElFormRules<UnbindInviteBindingRequest>>(() => ({
  inviterIdNum: [
    {
      required: true,
      message: t(
        'inviteBindingUnbindRecord.unbindDialog.placeholder.inviterIdNum'
      ),
      trigger: 'blur'
    }
  ],
  inviteeIdNum: [
    {
      required: true,
      message: t(
        'inviteBindingUnbindRecord.unbindDialog.placeholder.inviteeIdNum'
      ),
      trigger: 'blur'
    }
  ]
}))

const resetUnbindForm = () => {
  unbindForm.inviterIdNum = undefined
  unbindForm.inviteeIdNum = undefined
  unbindFormRef.value?.clearValidate()
}

const openUnbindDialog = () => {
  resetUnbindForm()
  unbindDialogVisible.value = true
}

const handleUnbindCancel = () => {
  unbindDialogVisible.value = false
  resetUnbindForm()
}

const handleUnbindConfirm = async () => {
  const valid = await unbindFormRef.value?.validate().catch(() => false)

  if (!valid) {
    return
  }
  if (unbindForm.inviterIdNum === unbindForm.inviteeIdNum) {
    message(t('inviteBindingUnbindRecord.message.sameUser'), {
      type: 'warning'
    })
    return
  }

  const confirmOperation = await ElMessageBox.confirm(
    t('inviteBindingUnbindRecord.unbindDialog.secondConfirmContent', {
      inviterIdNum: unbindForm.inviterIdNum,
      inviteeIdNum: unbindForm.inviteeIdNum
    }),
    t('inviteBindingUnbindRecord.unbindDialog.secondConfirmTitle'),
    {
      confirmButtonText: t('buttons.confirm'),
      cancelButtonText: t('buttons.cancel'),
      type: 'warning'
    }
  ).catch(() => 'cancel')

  if (confirmOperation !== 'confirm') {
    return
  }

  unbindSubmitting.value = true
  try {
    const res = await unbindInviteBinding({
      inviterIdNum: unbindForm.inviterIdNum,
      inviteeIdNum: unbindForm.inviteeIdNum
    })

    if (!res.success && res.resultCode !== 1) {
      message(res.message || t('operation.failed'), { type: 'error' })
      return
    }

    unbindDialogVisible.value = false
    if (res.result?.userDeleteError) {
      message(t('inviteBindingUnbindRecord.message.partialSuccess'), {
        type: 'warning',
        duration: 4000
      })
    } else {
      message(t('operation.success'), { type: 'success' })
    }
    onSearch()
  } catch (error: any) {
    console.error(error)
    message(error?.message || t('operation.failed'), { type: 'error' })
  } finally {
    unbindSubmitting.value = false
  }
}
</script>

<template>
  <div class="p-5">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.inviteBindingUnbindRecord')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="danger"
            @click="openUnbindDialog"
          >
            <el-icon class="el-icon--left">
              <IconifyIconOnline icon="ri:link-unlink" />
            </el-icon>
            {{ t('buttons.unbind') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="id"
            align-whole="center"
            min-height="50vh"
            max-height="68vh"
            :size="size"
            :columns="dynamicColumns"
            :data="tableData"
            :pagination="pagination"
            :header-cell-style="headerCellStyle"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          />
        </template>
      </PureTableBar>
    </el-card>

    <el-dialog
      v-model="unbindDialogVisible"
      class="invite-binding-unbind-dialog"
      :title="t('inviteBindingUnbindRecord.unbindDialog.title')"
      width="640px"
      draggable
      destroy-on-close
      :close-on-click-modal="false"
      @close="resetUnbindForm"
    >
      <el-form
        ref="unbindFormRef"
        :model="unbindForm"
        :rules="unbindRules"
        label-width="150px"
      >
        <el-form-item
          :label="t('inviteBindingUnbindRecord.unbindDialog.inviterIdNum')"
          prop="inviterIdNum"
        >
          <el-input-number
            v-model="unbindForm.inviterIdNum"
            class="unbind-id-input"
            :min="1"
            :controls="false"
            :placeholder="
              t(
                'inviteBindingUnbindRecord.unbindDialog.placeholder.inviterIdNum'
              )
            "
          />
        </el-form-item>

        <el-form-item
          :label="t('inviteBindingUnbindRecord.unbindDialog.inviteeIdNum')"
          prop="inviteeIdNum"
        >
          <el-input-number
            v-model="unbindForm.inviteeIdNum"
            class="unbind-id-input"
            :min="1"
            :controls="false"
            :placeholder="
              t(
                'inviteBindingUnbindRecord.unbindDialog.placeholder.inviteeIdNum'
              )
            "
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <CustomButton
          preset="close"
          @click="handleUnbindCancel"
        />

        <CustomButton
          preset="confirm"
          :loading="unbindSubmitting"
          @click="handleUnbindConfirm"
        />
      </template>
    </el-dialog>
  </div>
</template>

<style>
.invite-binding-unbind-dialog .el-dialog__body {
  padding-top: 12px;
}

.invite-binding-unbind-dialog .unbind-id-input {
  width: 360px;
}

.invite-binding-unbind-dialog .unbind-id-input .el-input__inner {
  text-align: left;
}
</style>
