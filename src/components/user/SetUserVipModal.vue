<script setup lang="ts">
import { inject, onMounted, reactive, ref } from 'vue'
import { queryVipList, updateUserVip } from '@/api/userList'
import { VipInfo } from '@/views/user/list/types'
import { message } from '@/utils/message'

const visible = ref(false)
const confirmLoading = ref(false)
const userIds = ref('')
const userNicknames = ref('')
const vipConfigList = ref<VipInfo[]>([])
const formModel = reactive({ vipId: '' })
const formRef = ref<ElFormInstance>()

const handleFetchData = inject<() => Promise<void>>('fetchData')

const props = defineProps<{
  clearSelection: () => void
}>()

const formRules: ElFormRules = {
  vipId: [{ required: true, message: '请选择VIP等级', trigger: 'change' }]
}

const open = (ids: string, nicknames: string) => {
  userIds.value = ids
  userNicknames.value = nicknames
  visible.value = true
}

const close = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
    confirmLoading.value = true
    const formData = { ...formModel, userIds: userIds.value }

    const res = await updateUserVip(formData)

    if (res.success) {
      message(res.message, { type: 'success' })
      close()
      await handleFetchData()
      props.clearSelection()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message('操作失败', { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const getLevelConfigList = async () => {
  try {
    const res = await queryVipList()

    vipConfigList.value = res.result || []
  } catch (error) {
    console.error(error)
    message('查询失败', { type: 'error' })
  }
}

onMounted(() => {
  getLevelConfigList()
})

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="操作"
    :width="800"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
    >
      <el-form-item label="操作用户">
        {{ userNicknames }}
      </el-form-item>

      <el-form-item
        label="VIP等级"
        prop="vipId"
      >
        <el-select
          v-model="formModel.vipId"
          placeholder="请选择VIP等级"
          clearable
        >
          <el-option
            v-for="item in vipConfigList"
            :key="item.id"
            :label="item.vipTitle"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="close"
      >
        关闭
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
