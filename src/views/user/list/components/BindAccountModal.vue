<script setup lang="ts">
import { bindKitiAccount, fetchUserList } from '@/api/userList'
import { computed, ref } from 'vue'
import ConfirmBindModal from './ConfirmBindModal.vue'
import { type NewUserListTableRow } from '../types'
import { isBindableAppSource } from '../columnsConfig.jsx'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'BindAccountModal'
})

const confirmBindModalRef = ref<InstanceType<typeof ConfirmBindModal>>()
const visible = ref(false)
const confirmLoading = ref(false)
const currentUser = ref<NewUserListTableRow | null>(null)

const kitiIdNum = ref('')
const kitiUser = ref<NewUserListTableRow | null>(null)
const searchLoading = ref(false)
const currentSourceIdLabel = computed(() =>
  currentUser.value?.appSource
    ? `${currentUser.value.appSource} ID`
    : t('common.userId')
)

const open = (row: NewUserListTableRow) => {
  currentUser.value = row
  kitiIdNum.value = ''
  kitiUser.value = null
  visible.value = true
}

const close = () => {
  visible.value = false
  currentUser.value = null
  kitiIdNum.value = ''
  kitiUser.value = null
}

const handleSearchKitiUser = async () => {
  if (!kitiIdNum.value) {
    kitiUser.value = null
    return
  }

  searchLoading.value = true
  try {
    const res = await fetchUserList({
      req: {
        idNum: kitiIdNum.value,
        appSource: 'KITI'
      },
      pageNo: 1,
      pageSize: 1
    })

    if (res.result?.records && res.result.records.length > 0) {
      kitiUser.value = res.result.records[0]
    } else {
      kitiUser.value = null
      message(t('userList.bindAccount.notKitiId'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    kitiUser.value = null
  } finally {
    searchLoading.value = false
  }
}

const handleConfirm = () => {
  if (!isBindableAppSource(currentUser.value?.appSource)) {
    return
  }

  if (!kitiUser.value) {
    message(t('userList.bindAccount.kitiIdPlaceholder'), { type: 'warning' })
    return
  }

  // check if status is normal
  if (kitiUser.value.status !== 0) {
    message(t('userList.bindAccount.invalidStatus'), { type: 'error' })
    return
  }

  confirmBindModalRef.value?.open(kitiUser.value)
}

const handleRealConfirm = async () => {
  if (!isBindableAppSource(currentUser.value?.appSource) || !kitiUser.value) {
    return
  }

  confirmBindModalRef.value?.setLoading(true)
  try {
    const res = await bindKitiAccount({
      appId: currentUser.value.appSource,
      wrapperIdNum: Number(currentUser.value.idNum),
      kitiIdNum: Number(kitiUser.value.idNum)
    })

    if (res.resultCode !== 1) {
      message(res.message, { type: 'error' })
      return
    }
    message(t('userList.bindAccount.bindSuccess'), { type: 'success' })
    emit('success')
    confirmBindModalRef.value?.close()
    close()
  } catch (error) {
    console.error(error)
  } finally {
    confirmBindModalRef.value?.setLoading(false)
  }
}

const emit = defineEmits(['success'])

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.bindAccount.title')"
    width="1000px"
    draggable
    :close-on-click-modal="false"
    @close="close"
  >
    <div
      v-loading="searchLoading"
      class="bind-account-container"
    >
      <div class="warning-text">{{ t('userList.bindAccount.warning') }}</div>

      <el-form
        label-width="130px"
        label-position="right"
        class="info-form"
      >
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="t('userList.bindAccount.appSource')">
              <el-input
                :value="currentUser?.appSource"
                disabled
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="currentSourceIdLabel">
              <el-input
                :value="currentUser?.idNum"
                disabled
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="t('common.avatar')">
              <el-avatar
                shape="square"
                :size="32"
                :src="currentUser?.avatar"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item :label="t('common.longUserId')">
              <el-input
                :value="currentUser?.id"
                disabled
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="t('userList.columns.nickname')">
              <el-input
                :value="currentUser?.nickname"
                disabled
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item :label="t('common.registerTime')">
              <el-input
                :value="currentUser?.registerTime"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-divider style="margin: 24px 0" />

      <div class="search-section">
        <span class="search-label"
          >{{ t('userList.bindAccount.kitiIdToBind') }}：</span
        >

        <el-input
          v-model="kitiIdNum"
          class="search-input"
          :placeholder="t('userList.bindAccount.kitiIdPlaceholder')"
          clearable
          @blur="handleSearchKitiUser"
          @keyup.enter="handleSearchKitiUser"
        >
          <template #append>
            <el-button @click="handleSearchKitiUser">
              {{ t('buttons.search') }}
            </el-button>
          </template>
        </el-input>
      </div>

      <template v-if="kitiUser">
        <el-form
          label-width="130px"
          label-position="right"
          class="info-form"
        >
          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="t('common.longUserId')">
                <el-input
                  :value="kitiUser.id"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('userList.columns.nickname')">
                <el-input
                  :value="kitiUser.nickname"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('common.avatar')">
                <el-avatar
                  shape="square"
                  :size="32"
                  :src="kitiUser.avatar"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="t('userList.columns.locationCountryCode')">
                <el-input
                  :value="kitiUser.locationCountryCode"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('userList.columns.basicCountryCode')">
                <el-input
                  :value="kitiUser.basicCountryCode"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('common.mobile')">
                <el-input
                  :value="kitiUser.mobile"
                  disabled
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="t('userList.detail.binding.google')">
                <el-input
                  :value="kitiUser.google || '/'"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('userList.detail.binding.ios')">
                <el-input
                  :value="kitiUser.ios || '/'"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item :label="t('userList.detail.binding.facebook')">
                <el-input
                  :value="kitiUser.facebook || '/'"
                  disabled
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="10">
            <el-col :span="8">
              <el-form-item :label="t('userList.detail.binding.vk')">
                <el-input
                  :value="kitiUser.vk || '/'"
                  disabled
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </template>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">{{ t('buttons.cancel') }}</el-button>

        <el-button
          type="primary"
          :loading="confirmLoading"
          @click="handleConfirm"
          >{{ t('userList.bindAccount.confirmBind') }}</el-button
        >
      </span>
    </template>
  </el-dialog>

  <ConfirmBindModal
    ref="confirmBindModalRef"
    @confirm="handleRealConfirm"
  />
</template>

<style scoped lang="scss">
.bind-account-container {
  padding: 10px 20px;

  .warning-text {
    margin-bottom: 30px;
    font-size: 16px;
    font-weight: bold;
    color: #f56c6c;
    text-align: center;
  }

  .info-form {
    :deep(.el-input.is-disabled .el-input__wrapper) {
      color: #606266;
      background-color: #f5f7fa;
    }

    :deep(.el-form-item) {
      margin-bottom: 18px;
    }
  }

  .search-section {
    display: flex;
    align-items: center;
    padding: 0 10px;
    margin-bottom: 24px;

    .search-label {
      margin-right: 16px;
      font-size: 15px;
      font-weight: bold;
      color: #303133;
    }

    .search-input {
      width: 360px;
    }
  }
}
</style>
