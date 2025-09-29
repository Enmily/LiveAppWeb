<script setup lang="ts">
import type { RoleForm, RoleItem } from '../../types'
import { addRole, updateRole } from '@/api/system'
import { ref, toRaw } from 'vue'
import { ElInputTag } from 'element-plus'
import ReCol from '@/components/ReCol'
import { isEqual } from '@kiti/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
// import { useConstants } from '../../constants'

defineOptions({
  name: 'RoleModal'
})

const emit = defineEmits<{ refresh: [] }>()

const ruleFormRef = ref()
// const switchStyle = {
//   '--el-switch-on-color': '#6abe39',
//   '--el-switch-off-color': '#e84749'
// }
const formRules: ElFormRules = {
  roleKey: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  roleName: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}
// const { REGION_OPTIONS } = useConstants()

const defaults = (): RoleForm => ({
  roleKey: '',
  roleName: '',
  roleSort: 1,
  permissions: [],
  // regions: [],
  status: 1
})
const form = ref<RoleForm>(defaults())
const title = ref('')
const visible = ref(false)
const loading = ref(false)
const isEdit = ref(false)
let origin = null

const showAdd = () => {
  loading.value = false
  title.value = t('buttons.add')
  form.value = defaults()
  isEdit.value = false
  visible.value = true
}
const showEdit = (row: RoleItem) => {
  loading.value = false
  title.value = t('buttons.edit')
  origin = structuredClone(toRaw(row))

  // 此处不操作菜单权限
  form.value = structuredClone(origin)
  isEdit.value = true
  visible.value = true
}
const clearPermissions = () => {
  form.value.permissions = []
}
const submit = async () => {
  const valid = await ruleFormRef.value.validate()

  if (!valid) {
    return
  }

  loading.value = true

  try {
    let res = null

    if (isEdit.value) {
      const data = { ...form.value }

      if (isEqual(origin, data)) {
        message(t('tips.noChange'))
        visible.value = false
        return
      }

      res = await updateRole(data)
    } else {
      res = await addRole({
        roleKey: form.value.roleKey,
        roleName: form.value.roleName,
        roleSort: form.value.roleSort,
        permissions: form.value.permissions,
        // regions: form.value.regions,
        status: form.value.status
      })
    }

    message(t('submit.success'), { type: 'success' })
    emit('refresh')
    visible.value = false
  } catch (e) {
    console.error(e)
    message(t('submit.failed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}

defineExpose({ showAdd, showEdit })
</script>

<template>
  <el-dialog
    v-model="visible"
    width="45%"
    class="system-role-modal"
    draggable
    :title="title"
    :close-on-click-modal="false"
  >
    <el-form
      ref="ruleFormRef"
      :model="form"
      :rules="formRules"
      label-width="auto"
    >
      <el-row :gutter="30">
        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('field.roleKey')"
            prop="roleKey"
          >
            <el-input
              v-model="form.roleKey"
              clearable
              autocomplete="off"
              :disabled="isEdit"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('field.roleName')"
            prop="roleName"
          >
            <el-input
              v-model="form.roleName"
              autocomplete="off"
              clearable
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('field.sorting')"
            prop="roleSort"
          >
            <el-input-number
              v-model="form.roleSort"
              style="width: 100%"
              :step="1"
              :min="1"
              :max="99"
            />
          </el-form-item>
        </ReCol>

        <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('common.permissions')"
            prop="permissions"
          >
            <el-input-tag
              v-model="form.permissions"
              clearable
              draggable
              delimiter=","
              tag-effect="plain"
              tag-type="primary"
              @clear="clearPermissions"
            />
          </el-form-item>
        </ReCol>

        <!-- <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item
            :label="t('common.regions')"
            prop="regions"
          >
            <el-select
              v-model="form.regions"
              multiple
            >
              <el-option
                v-for="item in REGION_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </ReCol> -->

        <!-- <ReCol
          :value="12"
          :xs="24"
          :sm="24"
        >
          <el-form-item label="用户状态">
            <el-switch
              v-model="form.status"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              :active-text="t('status.enabled')"
              :inactive-text="t('status.disabled')"
              :style="switchStyle"
            />
          </el-form-item>
        </ReCol> -->
      </el-row>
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
