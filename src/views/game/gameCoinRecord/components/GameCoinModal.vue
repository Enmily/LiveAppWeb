<script setup lang="ts">
import type {
  UserListSearchParams,
  UserListTableRow
} from '@/views/user/list/types'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { getSearchColumns, getUserColumns } from './columnsConfig'
import type { GameCoinAddFormData } from '../types'
import { addGameCoin } from '@/api/game/gameCoinManage'
import { getListData } from '@/api/userList'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameCoinModal'
})

const emit = defineEmits<{
  confirm: []
}>()

const visible = ref(false)
const loading = ref(false)

const formRef = ref<ElFormInstance>()
const formData = ref<GameCoinAddFormData>({})

const userSearchParams = ref({})
const user = ref<{
  id?: number
  name?: string
}>({})

const userListModalRef = useTemplateRef('userListModalRef')
// 游戏币状态 1-增加 2-减少
const options = [
  {
    label: t('common.increase'),
    value: 1
  }
  // 暂不考虑减少
  // {
  //   label: t('common.decrease'),
  //   value: 2
  // }
]

const rules = computed(() => ({
  userId: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  amount: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  status: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ],
  title: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  isLock: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ],
  isPop: [
    { required: true, message: t('validator.required'), trigger: 'change' }
  ],
  // 只有不上锁的游戏币才需要选择有效期
  effectiveFlag:
    formData.value.isLock === 0
      ? [
          {
            required: true,
            message: t('validator.required'),
            trigger: 'change'
          }
        ]
      : []
}))

// 监听用户选择
watch(
  () => user.value.id,
  newId => {
    if (newId) {
      formData.value.userId = newId
    }
  }
)

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields()
  Object.assign(formData, {})
  user.value = {}
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
    loading.value = true
    await addGameCoin(formData.value)
    message(t('submit.success'), {
      type: 'success'
    })
    emit('confirm')
    visible.value = false
    resetForm()
  } catch (error) {
    console.error(t('game.gameCoinRecord.modal.formValidationFailed'), error)
  } finally {
    loading.value = false
  }
}

// 关闭对话框
const handleClose = () => {
  visible.value = false
  resetForm()
}

const openUserListModal = () => {
  userListModalRef.value?.open()
}

const handleSelectUser = (row: UserListTableRow) => {
  user.value.id = row.idNum
  user.value.name = row.nickname
}

defineExpose({
  open: () => (visible.value = true),
  close: handleClose
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('game.gameCoinRecord.modal.title')"
    width="700px"
    :close-on-click-modal="false"
    @closed="handleClose"
  >
    <template #default>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="auto"
        @click.stop
      >
        <el-row :gutter="24">
          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('game.gameCoinRecord.modal.user')"
              prop="userId"
              required
            >
              <template v-if="!user.id">
                <CustomButton
                  type="primary"
                  @click="openUserListModal()"
                >
                  {{ t('common.selectUser') }}
                </CustomButton>
              </template>

              <template v-else>
                <el-tooltip
                  placement="top"
                  :content="user.name"
                >
                  {{ user.name }}
                </el-tooltip>
              </template>
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('game.gameCoinRecord.modal.gameCoinStatus')"
              prop="status"
              required
            >
              <el-select v-model="formData.status">
                <el-option
                  v-for="option in options"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col
            :xs="24"
            :sm="12"
            :md="12"
            :lg="12"
          >
            <el-form-item
              :label="t('game.gameCoinRecord.modal.amount')"
              prop="amount"
              required
            >
              <el-input-number
                v-model="formData.amount"
                type="number"
                :min="1"
                :placeholder="t('common.pleaseInput')"
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24">
            <el-form-item
              :label="t('game.gameCoinRecord.table.title')"
              prop="title"
              required
            >
              <el-input
                v-model="formData.title"
                style="width: 70%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item
              :label="t('game.gameCoinRecord.modal.isLock')"
              prop="isLock"
              required
            >
              <el-radio-group v-model="formData.isLock">
                <el-radio :value="1">{{ t('common.yes') }}</el-radio>

                <el-radio :value="0">{{ t('common.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item
              :label="t('game.gameCoinRecord.modal.isPop')"
              prop="isPop"
              required
            >
              <el-radio-group v-model="formData.isPop">
                <el-radio :value="1">
                  {{
                    `${t('common.yes')} (${t('game.gameCoinRecord.modal.popTips')})`
                  }}
                </el-radio>

                <el-radio :value="0">{{ t('common.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col
            v-if="formData.isLock === 0"
            :span="24"
          >
            <el-form-item
              :label="t('game.gameCoinRecord.modal.effectiveFlag')"
              prop="effectiveFlag"
            >
              <el-radio-group
                v-model="formData.effectiveFlag"
                class="flex-col justify-center items-center"
              >
                <el-radio :value="0">
                  {{ t('game.gameCoinRecord.modal.forever') }}
                </el-radio>

                <el-radio
                  :value="1"
                  class="w-full"
                >
                  {{ t('game.gameCoinRecord.modal.limit') }}
                </el-radio>
              </el-radio-group>

              <div class="text-xs">
                （{{ t('game.gameCoinRecord.modal.effectiveFlagTips') }}）
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- @vue-generic { UserListSearchParams, UserListTableRow } -->
      <ListModal
        ref="userListModalRef"
        :title="t('menus.userList')"
        search-label-width="auto"
        :search-columns="getSearchColumns()"
        :table-columns="getUserColumns()"
        :search-params="userSearchParams as any"
        :fetch-api="getListData"
        @confirm="handleSelectUser"
      >
        <template #avatar="{ row }">
          <el-avatar
            shape="square"
            :src="row.avatar"
          />
        </template>
      </ListModal>
    </template>

    <template #footer>
      <div class="text-right">
        <CustomButton @click="handleClose">{{
          t('buttons.cancel')
        }}</CustomButton>

        <CustomButton
          type="primary"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ t('buttons.confirm') }}
        </CustomButton>
      </div>
    </template>
  </el-dialog>
</template>
