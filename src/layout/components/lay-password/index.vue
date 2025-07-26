<script setup lang="ts">
import ChangePasswordModal from './components/ChangePasswordModal.vue'
import Lock from '~icons/ri/lock-fill'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'LayPassword'
})

const passwordModalRef = ref<typeof ChangePasswordModal>()
const changePassword = () => {
  passwordModalRef.value.show()
}
</script>

<template>
  <div class="password-item">
    <el-dropdown-item @click="changePassword">
      <IconifyIconOffline
        :icon="Lock"
        style="margin: 5px"
      />
      {{ t('buttons.changePassword') }}
    </el-dropdown-item>

    <Teleport to="body">
      <ChangePasswordModal ref="passwordModalRef" />
    </Teleport>
  </div>
</template>
