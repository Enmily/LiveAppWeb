<script setup lang="ts">
import { SVP_LEVEL_OPTIONS, getPageConfig } from '../pageConfig'
import {
  addInterveneVip,
  editInterveneVip,
  queryInterveneVip
} from '@/api/userManage/vipManage'
import type { VipFormData } from '../types'
import dayjs from 'dayjs'
import { ref } from 'vue'

import ListModal from '@/components/ListModal/src/index.vue'
import { VipRecord } from '../types'
import { getListData } from '@/api/userList'
import { message } from '@/utils/message'

import { t } from '@/plugins/i18n'

// v-model for visibility
const visible = defineModel<boolean>({
  required: false,
  default: false
})

const { userTableColumns, userSearchColumns } = getPageConfig()

// emits
const emits = defineEmits<{
  ok: []
  cancel: []
}>()

// form state
const formRef = ref()
const confirmLoading = ref(false)
const form = ref<VipFormData>({
  userId: '',
  userName: '',
  vipLevel: undefined,
  remake: '',
  timeRange: []
})
const rules = ref({
  userId: [
    {
      required: true,
      message: t('vipManage.messages.pleaseSelectUser'),
      trigger: 'change'
    }
  ],
  userName: [
    {
      required: true,
      message: t('vipManage.messages.pleaseSelectUser'),
      trigger: 'change'
    }
  ],
  vipLevel: [
    {
      required: true,
      message: t('vipManage.messages.pleaseSelectVipLevel'),
      trigger: 'change'
    }
  ],
  timeRange: [
    {
      required: true,
      message: t('vipManage.messages.pleaseInputInterveneTime'),
      trigger: 'change'
    }
  ]
})

const disabledDate = (time: Date) => dayjs(time).isBefore(dayjs(), 'day') // 禁用当前时间之前的时间

// 设置默认时间范围
const getDefaultTimeRange = (): [string, string] => {
  const now = dayjs()
  const start = now
  const end = now.add(24, 'hour') // 加24小时

  return [
    start.format('YYYY-MM-DD HH:mm:ss'),
    end.format('YYYY-MM-DD HH:mm:ss')
  ]
}

// 根据记录设置时间范围
const setTimeRangeFromRecord = (record: VipRecord) => {
  if (record.interveneStartTime === null && record.interveneEndTime === null) {
    form.value.timeRange = getDefaultTimeRange()
  } else {
    form.value.timeRange = [record.interveneStartTime, record.interveneEndTime]
  }
}

// ListModal control
const userListVisible = ref(false)
const openUserList = () => (userListVisible.value = true)
const closeUserList = () => {
  userListVisible.value = false
}

const onUserPicked = (row: any) => {
  form.value.userId = row.id ?? row.idNum
  form.value.userName = row.nickname ?? row.name ?? ''
  // 直接设置 visible 为 false，避免触发 ListModal 的 close 方法
  userListVisible.value = false
}

const isEdit = ref(false)

const open = (record?: VipRecord) => {
  visible.value = true
  if (record) {
    isEdit.value = true
    form.value.userId = record.userId ?? record.idNum ?? ''
    form.value.userName = record.userName ?? record.nickname ?? ''
    form.value.vipLevel = record.vipLevel ?? undefined
    form.value.remake = record.remake ?? ''
    setTimeRangeFromRecord(record)
  } else {
    isEdit.value = false
    resetForm()
  }
}

const resetForm = () => {
  form.value.userId = ''
  form.value.userName = ''
  form.value.vipLevel = undefined
  form.value.remake = ''
  form.value.timeRange = getDefaultTimeRange()
}

const close = () => {
  visible.value = false
  resetForm()
}

const handleCancel = () => {
  emits('cancel')
  close()
}

// 表单验证
const validateForm = (): boolean => {
  if (form.value.timeRange.length === 2) {
    const startTime = new Date(form.value.timeRange[0]).getTime()
    const endTime = new Date(form.value.timeRange[1]).getTime()

    if (startTime >= endTime) {
      message(t('vipManage.messages.interveneTimeError'), {
        type: 'warning'
      })
      return false
    }
  }
  return true
}

// 构建提交数据
const buildSubmitData = () => ({
  userId: form.value.userId,
  vipLevel: form.value.vipLevel,
  remake: form.value.remake,
  interveneStartTime: form.value.timeRange[0],
  interveneEndTime: form.value.timeRange[1]
})

// 提交数据
const submitData = async (formData: any) => {
  try {
    // 检查用户是否已存在VIP记录
    const checkRes = await queryInterveneVip({ userId: form.value.userId })

    if (!checkRes.success) {
      message(
        checkRes.message || t('vipManage.messages.failedToQueryUserInfo'),
        { type: 'warning' }
      )
      return false
    }

    const selectData = checkRes.result
    let res

    if (!selectData) {
      // 新增
      res = await addInterveneVip(formData)
    } else {
      // 编辑
      res = await editInterveneVip(formData)
    }

    if (res.success) {
      message(res.message || t('vipManage.messages.operationSuccess'), {
        type: 'success'
      })
      return true
    }
    message(res.message || t('vipManage.messages.operationFailed'), {
      type: 'warning'
    })
    return false
  } catch (error) {
    console.error('提交数据失败:', error)
    message(t('vipManage.messages.operationFailedPleaseRetry'), {
      type: 'error'
    })
    return false
  }
}

// 主处理函数
const handleOk = async () => {
  try {
    // 表单验证
    if (!validateForm()) {
      return
    }

    // Element Plus 表单验证
    await formRef.value?.validate()
    confirmLoading.value = true

    // 构建提交数据
    const formData = buildSubmitData()

    // 提交数据
    const success = await submitData(formData)

    if (success) {
      emits('ok')
      close()
    }
  } catch (error) {
    console.error('操作失败:', error)
    message(t('vipManage.messages.operationFailedPleaseRetry'), {
      type: 'error'
    })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? t('vipManage.editVip') : t('vipManage.addVip')"
    width="800"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="auto"
    >
      <el-form-item
        :label="t('vipManage.selectUser')"
        prop="userName"
      >
        <el-space>
          <el-input
            v-model="form.userName"
            :placeholder="t('vipManage.pleaseSelect')"
            disabled
            style="width: 240px"
          />

          <el-button
            type="primary"
            :disabled="isEdit"
            @click="openUserList"
          >
            {{ t('vipManage.select') }}
          </el-button>
        </el-space>
      </el-form-item>

      <el-form-item
        :label="t('vipManage.svipLevel')"
        prop="vipLevel"
      >
        <el-select
          v-model="form.vipLevel"
          :placeholder="t('vipManage.pleaseSelectSvipLevel')"
          style="width: 240px"
        >
          <el-option
            v-for="lvl in SVP_LEVEL_OPTIONS"
            :key="lvl.value"
            :label="lvl.label"
            :value="lvl.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item :label="t('vipManage.remark')">
        <el-input
          v-model="form.remake"
          type="textarea"
          :rows="3"
          :placeholder="t('vipManage.pleaseInputRemark')"
        />
      </el-form-item>

      <el-form-item
        :label="t('vipManage.interveneTime')"
        prop="timeRange"
      >
        <el-date-picker
          v-model="form.timeRange"
          type="datetimerange"
          :range-separator="t('vipManage.to')"
          :start-placeholder="t('vipManage.startTime')"
          :end-placeholder="t('vipManage.endTime')"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          :disabled-date="disabledDate"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleCancel">{{ t('buttons.close') }}</el-button>

      <el-button
        type="primary"
        @click="handleOk"
        >{{ t('buttons.confirm') }}</el-button
      >
    </template>

    <!-- 用户选择弹窗（基于通用 ListModal） -->
    <ListModal
      v-if="userListVisible"
      v-model="userListVisible"
      :title="t('vipManage.selectUser')"
      :search-columns="userSearchColumns"
      :table-columns="userTableColumns"
      :fetch-api="getListData"
      :row-key="t('vipManage.id')"
      :immediate="true"
      @confirm="onUserPicked"
      @cancel="closeUserList"
    >
      <template #avatar="{ row }">
        <el-avatar
          shape="square"
          :src="row.avatar"
          :size="40"
        />
      </template>
    </ListModal>
  </el-dialog>
</template>
