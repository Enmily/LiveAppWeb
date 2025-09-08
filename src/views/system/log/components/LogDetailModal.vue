<script setup lang="ts">
import { computed, ref } from 'vue'
import { LogItem } from '../../types'
import dayjs from 'dayjs'
import { t } from '@/plugins/i18n'
import { useConstants } from '../../constants'

defineOptions({
  name: 'LogDetailModal'
})

const visible = ref(false)
const item = ref<LogItem>()
const { operatorTypeMap } = useConstants()

const operatorType = computed(() => {
  if (!item.value) {
    return ''
  }

  return operatorTypeMap[item.value.operatorType]
})
const requestStr = computed(() => {
  if (!item.value) {
    return ''
  }

  const { requestMethod, operUrl } = item.value

  return `${requestMethod} ${operUrl}`
})
const requestTime = computed(() =>
  dayjs(item.value.createTime).format('YYYY-MM-DD HH:mm:ss')
)

const show = (row: LogItem) => {
  item.value = row
  visible.value = true
}

defineExpose({
  show
})
</script>

<template>
  <el-dialog
    v-model="visible"
    draggable
    :title="t('menus.log') + t('field.detail')"
    class="log-detail-modal"
    width="65%"
  >
    <el-descriptions
      :column="2"
      label-width="auto"
      class="p-4"
      border
    >
      <el-descriptions-item label="操作主键">
        {{ item.operId }}
      </el-descriptions-item>

      <el-descriptions-item label="操作人">
        【{{ operatorType }}】{{ item.operName }}
      </el-descriptions-item>

      <el-descriptions-item label="请求信息">
        {{ requestStr }}
      </el-descriptions-item>

      <el-descriptions-item label="操作状态">
        {{ item.status === 0 ? '成功' : '失败' }}
      </el-descriptions-item>

      <el-descriptions-item label="操作时间">
        {{ requestTime }}
      </el-descriptions-item>

      <el-descriptions-item label="错误消息">
        <pre>{{ item.errorMsg }}</pre>
      </el-descriptions-item>

      <el-descriptions-item label="请求参数">
        <el-input
          v-model="item.operParam"
          type="textarea"
          disabled
          :rows="4"
        />
      </el-descriptions-item>

      <el-descriptions-item label="响应结果">
        <el-input
          v-model="item.jsonResult"
          type="textarea"
          disabled
          :rows="4"
        />
      </el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>
