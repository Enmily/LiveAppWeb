<script setup lang="ts">
import type {
  GameConfigMemberOperation,
  GameConfigTeamLeaderOperation
} from '../types'
import { h, ref } from 'vue'
import {
  memberOperationsApi,
  teamLeaderOperationsApi
} from '@/api/game/gameActivityConfig'
import { ElMessageBox } from 'element-plus'
import type { FormRules } from 'element-plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameConfigModal'
})

const emits = defineEmits<{
  confirm: []
}>()

const props = defineProps<{
  teamRegion: string
}>()

const visible = ref(false)
const loading = ref(false)
const pageLoading = ref(false)
const type = ref<'team' | 'member'>('team')
const formRef = ref<ElFormInstance>()

type FormModel = {
  id?: number
  operationType: string
  teamLeaderNumId: string
  memberIdNums: string
  teamLeaderNumIds: string
  teamNameForAdd: string
}

const formData = ref<FormModel>({
  operationType: '',
  teamLeaderNumId: '',
  memberIdNums: '',
  teamLeaderNumIds: '',
  teamNameForAdd: ''
})

const operateType = [
  {
    label: t('gameActivityConfig.add'),
    value: 'add'
  },
  {
    label: t('gameActivityConfig.delete'),
    value: 'delete'
  }
]

const rules: FormRules = {
  time: [{ required: true, message: t('validator.required'), trigger: 'blur' }]
}

const resetForm = () => {
  formRef.value?.resetFields()
}

const open = async () => {
  visible.value = true
  formData.value = {
    operationType: '',
    teamLeaderNumId: '',
    memberIdNums: '',
    teamLeaderNumIds: '',
    teamNameForAdd: ''
  }
}

const close = () => {
  resetForm()
  formData.value = {
    operationType: '',
    teamLeaderNumId: '',
    memberIdNums: '',
    teamLeaderNumIds: '',
    teamNameForAdd: ''
  }
  type.value = 'team'
  visible.value = false
}

const handleConfirm = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  if (formData.value.operationType === 'delete') {
    try {
      await ElMessageBox.confirm(
        h('div', null, [
          h(
            'p',
            null,
            type.value === 'team'
              ? t('gameActivityConfig.confirmDeleteTeam')
              : t('gameActivityConfig.confirmDeleteMember')
          ),
          type.value === 'team'
            ? h(
                'p',
                null,
                t('gameActivityConfig.teamLeaderNumIds', {
                  teamLeaderNumIds: formData.value.teamLeaderNumIds
                })
              )
            : [
                h(
                  'p',
                  null,
                  t('gameActivityConfig.teamLeaderNumId', {
                    teamLeaderNumId: formData.value.teamLeaderNumId
                  })
                ),
                h(
                  'p',
                  null,
                  t('gameActivityConfig.memberIdNums', {
                    memberIdNums: formData.value.memberIdNums
                  })
                )
              ]
        ]),
        t('gameActivityConfig.tips'),
        {
          confirmButtonText: t('buttons.confirm'),
          cancelButtonText: t('buttons.cancel'),
          type: 'warning'
        }
      )
    } catch {
      return
    }
  }

  try {
    loading.value = true
    let res: BaseResponse

    if (type.value === 'team') {
      const payload: GameConfigTeamLeaderOperation = {
        operationType: formData.value.operationType,
        teamLeaderNumIds: formatData(formData.value.teamLeaderNumIds),
        regionForAdd: props.teamRegion
      }

      if (formData.value.operationType === 'add') {
        payload.teamNameForAdd = formData.value.teamNameForAdd
      }

      res = await teamLeaderOperationsApi(payload)
    } else {
      const payload: GameConfigMemberOperation = {
        operationType: formData.value.operationType,
        teamLeaderNumId: formData.value.teamLeaderNumId,
        memberIdNums: formatData(formData.value.memberIdNums)
      }

      res = await memberOperationsApi(payload)
    }

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      close()
      emits('confirm')
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

// 多个值用回车空格或逗号分隔，处理成用逗号分隔的值返回
const formatData = (value: string) =>
  value.replace(/\s+/g, ',').replace(/,+/g, ',')

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="700px"
    title="操作"
    draggable
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-radio-group
      v-model="type"
      class="mb-2"
    >
      <el-radio-button
        :label="t('gameActivityConfig.teamOperation')"
        value="team"
      />

      <el-radio-button
        :label="t('gameActivityConfig.memberOperation')"
        value="member"
      />
    </el-radio-group>

    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('gameActivityConfig.operationType')"
        prop="operationType"
      >
        <el-select v-model="formData.operationType">
          <el-option
            v-for="item in operateType"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'add'"
        :label="t('gameActivityConfig.captainId')"
        prop="teamLeaderNumIds"
      >
        <el-input
          v-model="formData.teamLeaderNumIds"
          :placeholder="t('gameActivityConfig.teamOperationTips')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'delete'"
        :label="t('gameActivityConfig.captainId')"
        prop="teamLeaderNumIds"
      >
        <el-input
          v-model="formData.teamLeaderNumIds"
          :placeholder="t('gameActivityConfig.teamOperationTips')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'add'"
        :label="t('gameActivityConfig.teamName')"
        prop="teamNameForAdd"
      >
        <el-input
          v-model="formData.teamNameForAdd"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'team' && formData.operationType === 'add'"
        :label="t('gameActivityConfig.teamName')"
        prop="teamNameForAdd"
      >
        <el-input
          v-model="formData.teamNameForAdd"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'member'"
        :label="t('gameActivityConfig.captainId')"
        prop="teamLeaderNumId"
      >
        <el-input
          v-model="formData.teamLeaderNumId"
          :placeholder="t('gameActivityConfig.teamOperationTips')"
        />
      </el-form-item>

      <el-form-item
        v-if="type === 'member'"
        :label="t('gameActivityConfig.memberId')"
        prop="memberIdNums"
      >
        <el-input
          v-model="formData.memberIdNums"
          type="textarea"
          :placeholder="t('gameActivityConfig.pleaseInputMemberIdNums')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        {{ t('buttons.cancel') }}
      </el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="handleConfirm"
      >
        {{ t('buttons.confirm') }}
      </el-button>
    </template>
  </el-dialog>
</template>
