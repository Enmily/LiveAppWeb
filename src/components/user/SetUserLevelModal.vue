<script setup lang="ts">
import { computed, inject, onMounted, reactive, ref } from 'vue'
import { queryLevelConfigList, updateUserLevel } from '@/api/userList'
import { message } from '@/utils/message'

const record = ref({})
const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()

// 表单数据
const formModel = reactive({
  userId: '',
  levelId: null,
  wealthLevelId: null
})

const formRules: ElFormRules = {
  levelId: [{ required: true, message: '请选择魅力等级', trigger: 'change' }],
  wealthLevelId: [
    { required: true, message: '请选择财富等级', trigger: 'change' }
  ]
}

const levelConfigList = ref([])
const beautyConfigList = computed(() =>
  levelConfigList.value.filter(item => item.levelType === 2)
)

const wealthConfigList = computed(() =>
  levelConfigList.value.filter(item => item.levelType === 1)
)

const getLevelConfigList = async () => {
  try {
    const res = await queryLevelConfigList()

    if (res.success && res.result) {
      levelConfigList.value = res.result
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message('查询失败', { type: 'error' })
  }
}

const edit = recordVal => {
  record.value = recordVal
  Object.assign(formModel, {
    userId: recordVal.id,
    levelId: recordVal.userLevelId,
    wealthLevelId: recordVal.wealthLevelId
  })
  visible.value = true
}

const handleCancel = () => {
  formRef.value?.resetFields()
  visible.value = false
}

const handleFetchData = inject<() => Promise<void>>('fetchData')

const handleOk = async (formEl: ElFormInstance) => {
  if (!formEl) {
    return
  }

  try {
    await formRef.value.validate()

    confirmLoading.value = true

    const params = {
      ...record.value,
      userId: formModel.userId,
      id: formModel.levelId,
      wealthLevelId: formModel.wealthLevelId
    }

    const res = await updateUserLevel(params)

    if (res.success) {
      message('等级更新成功', { type: 'success' })
      handleCancel()
      await handleFetchData()
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message('操作失败', { type: 'error' })
  } finally {
    visible.value = false
    confirmLoading.value = false
  }
}

onMounted(() => {
  getLevelConfigList()
})

defineExpose({ edit })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="配置等级"
    width="800px"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      label-width="120px"
      :rules="formRules"
    >
      <el-form-item
        label="魅力等级"
        prop="levelId"
      >
        <el-select
          v-model="formModel.levelId"
          placeholder="请选择魅力等级"
          clearable
          class="form-select"
        >
          <el-option
            v-for="item in beautyConfigList"
            :key="item.id"
            :label="item.levelNum"
            :value="item.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        label="财富等级"
        prop="wealthLevelId"
      >
        <el-select
          v-model="formModel.wealthLevelId"
          placeholder="请选择财富等级"
          clearable
          class="form-select"
        >
          <el-option
            v-for="item in wealthConfigList"
            :key="item.id"
            :label="item.levelNum"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button
        type="info"
        @click="handleCancel"
      >
        关闭
      </el-button>

      <el-button
        type="primary"
        :loading="confirmLoading"
        @click="handleOk(formRef)"
      >
        确定
      </el-button>
    </template>
  </el-dialog>
</template>
