<script setup lang="ts">
import DomainSpeedList from './DomainSpeedList.vue'
import DomainTransfer from './DomainTransfer.vue'
import type { NewUserListTableRow } from '../types'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'DomainListConfigModal'
})

const visible = ref(false)
const currentUserId = ref('')

const open = (row: NewUserListTableRow) => {
  currentUserId.value = row.id
  visible.value = true
}
const close = () => {
  currentUserId.value = ''
  visible.value = false
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('userList.detail.sections.domain')"
    width="80%"
    draggable
    :close-on-click-modal="false"
    @close="close"
  >
    <DomainSpeedList
      v-if="currentUserId"
      :user-id="currentUserId"
    />

    <el-card class="mt-2">
      <DomainTransfer
        v-if="currentUserId"
        :user-id="currentUserId"
      />
    </el-card>
  </el-dialog>
</template>
