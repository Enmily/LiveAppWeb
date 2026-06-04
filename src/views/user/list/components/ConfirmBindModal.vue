<script setup lang="ts">
import type { NewUserListTableRow } from '../types'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'ConfirmBindModal'
})

const visible = ref(false)
const kitiUser = ref<NewUserListTableRow | null>(null)
const confirmLoading = ref(false)

const open = (user: NewUserListTableRow) => {
  kitiUser.value = user
  visible.value = true
}

const close = () => {
  visible.value = false
  kitiUser.value = null
}

const handleConfirm = () => {
  emit('confirm')
}

const setLoading = (loading: boolean) => {
  confirmLoading.value = loading
}

const emit = defineEmits(['confirm'])

defineExpose({ open, close, setLoading })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('common.tips')"
    width="400px"
    draggable
    :close-on-click-modal="false"
    @close="close"
  >
    <div
      v-if="kitiUser"
      class="confirm-content"
    >
      <h3 class="confirm-title">
        {{ t('userList.bindAccount.confirmMessage') }}
      </h3>

      <div class="info-list">
        <div class="info-item">
          <span class="label">{{ t('userList.bindAccount.confirmId') }}</span>

          <span class="value">{{ kitiUser.idNum }}</span>
        </div>

        <div class="info-item">
          <span class="label">{{ t('userList.columns.nickname') }}：</span>

          <span class="value">{{ kitiUser.nickname }}</span>
        </div>

        <div class="info-item avatar-item">
          <span class="label">{{ t('common.avatar') }}：</span>

          <el-avatar
            shape="square"
            :size="40"
            :src="kitiUser.avatar"
            class="avatar"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="close">{{ t('buttons.cancel') }}</el-button>

        <el-button
          type="primary"
          :loading="confirmLoading"
          @click="handleConfirm"
        >
          {{ t('userList.bindAccount.confirmBind') }}
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.confirm-content {
  padding: 10px 0;
  text-align: center;

  .confirm-title {
    margin-bottom: 24px;
    font-size: 16px;
    font-weight: bold;
    color: #303133;
  }

  .info-list {
    display: inline-flex;
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
    font-size: 14px;
    color: #606266;

    .info-item {
      display: flex;
      align-items: center;

      .label {
        font-weight: bold;
        color: #303133;
      }

      &.avatar-item {
        .avatar {
          border: 1px solid #ebeef5;
          border-radius: 4px;
        }
      }
    }
  }
}
</style>
