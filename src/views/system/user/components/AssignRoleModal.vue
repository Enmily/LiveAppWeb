<script setup lang="ts">
import { AssignRoleInfo, RoleObj, UserInfo } from '../../types'
import { computed, ref } from 'vue'
import { assignRoles } from '@/api/system'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const emit = defineEmits<{ refresh: [] }>()
const props = defineProps<{
  roleObj: RoleObj
}>()
const form = ref<AssignRoleInfo>({
  userId: '',
  username: '',
  ids: []
})
const visible = ref(false)
const loading = ref(false)
const title = computed(() => `分配 ${form.value.username} 用户的角色`)

const show = (row: UserInfo) => {
  const { userId, username, roles: keys } = row
  const ids = props.roleObj.roles
    .filter(item => keys.includes(item.roleKey))
    .map(item => item.roleId)

  // 检查原来已有的角色，现在是否仍存在，不存在的要过滤
  form.value = {
    userId,
    username,
    ids
  }

  loading.value = false
  visible.value = true
}

const submit = () => {
  loading.value = true
  assignRoles({
    userId: form.value.userId,
    roleIds: form.value.ids
  })
    .then(() => {
      message('分配角色成功', { type: 'success' })
      emit('refresh')
      visible.value = false
    })
    .catch(err => {
      console.error(err)
      message('分配角色失败', { type: 'error' })
    })
    .finally(() => {
      loading.value = false
    })
}

defineExpose({ show })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    :close-on-click-modal="false"
    width="450px"
    draggable
  >
    <el-form
      :model="form"
      label-width="80px"
      label-position="right"
    >
      <el-form-item
        :label="t('system.role.list')"
        prop="ids"
      >
        <el-select
          v-model="form.ids"
          :placeholder="t('system.role.listPlaceholder')"
          class="w-full"
          filterable
          clearable
          multiple
        >
          <el-option
            v-for="(item, index) in roleObj.roleOptions"
            :key="index"
            :value="item.value"
            :label="item.label"
          >
            {{ item.label }}
          </el-option>
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">{{ t('buttons.close') }}</el-button>

      <el-button
        type="primary"
        :loading="loading"
        @click="submit"
      >
        {{ t('buttons.submit') }}
      </el-button>
    </template>
  </el-dialog>
</template>
