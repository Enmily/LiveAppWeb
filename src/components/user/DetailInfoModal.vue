<script setup lang="ts">
import {
  AUTH_STATUS_MAP,
  REAL_NAME_AUTH_MAP,
  STATUS_FILTER_MAP,
  STATUS_TYPE_MAP,
  USER_DETAIL_COLUMNS,
  VIDEO_STATUS_MAP,
  VIP_LEVEL_MAP
} from '@/constants/user'
import type {
  UserDetailColumn,
  UserListTableRow
} from '@/views/user/list/types'
import { ref } from 'vue'

const visible = ref(false)
const record = ref<UserListTableRow>(null)

const open = (recordVal: UserListTableRow) => {
  record.value = recordVal
  visible.value = true
}

const splitTags = (tags: string) =>
  tags?.split(',').filter(tag => tag.trim()) || []

const getValueByPath = (obj: UserListTableRow, path: string) =>
  path.split('.').reduce((acc, part) => acc?.[part], obj)

const renderValue = (
  columnItem: UserDetailColumn,
  recordItem: UserListTableRow
) => {
  const value = getValueByPath(recordItem, columnItem.field)

  switch (columnItem.type) {
    case 'sex':
      return value === 0 ? '女' : '男'
    case 'status':
      return STATUS_FILTER_MAP[value] || '未知'
    case 'zhenren':
      return AUTH_STATUS_MAP[value] || '未知'
    case 'video':
      return VIDEO_STATUS_MAP[value] || '未知'
    case 'vipLevel':
      return VIP_LEVEL_MAP[value] || '未知'
    case 'isNotFilter':
      return value === 1 ? '是' : '否'
    case 'shiming':
      return REAL_NAME_AUTH_MAP[value] || '未知'
    default:
      return value || '无'
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="详情"
    width="80%"
  >
    <div style="margin-bottom: 20px">
      <el-descriptions
        border
        label-width="125px"
      >
        <el-descriptions-item
          v-for="item in USER_DETAIL_COLUMNS"
          :key="item.label"
          :label="item.label"
        >
          <!-- avatar 特殊处理 -->
          <template v-if="item.type === 'avatar'">
            <el-image
              :src="record.avatar"
              :preview-src-list="[record.avatar]"
              fit="cover"
              style="width: 120px; height: 120px"
            />
          </template>

          <template v-else-if="item.type === 'boundInfo'">
            <div>
              <span>{{ record.boundInfo[item.field] || '-' }}</span>
            </div>
          </template>

          <!-- tag 类型处理 -->
          <template v-else-if="item.type === 'tags'">
            <el-tag
              v-for="tag in splitTags(getValueByPath(record, item.field))"
              :key="tag"
              style="margin-right: 5px"
            >
              {{ tag }}
            </el-tag>
          </template>

          <!-- 统一渲染 -->
          <template v-else>
            <template v-if="item.type === 'status'">
              <el-tag
                :type="STATUS_TYPE_MAP[getValueByPath(record, item.field)]"
              >
                {{ renderValue(item, record) }}
              </el-tag>
            </template>

            <template v-else>
              {{ renderValue(item, record) }}
            </template>
          </template>
        </el-descriptions-item>
      </el-descriptions>
    </div>

    <template #footer>
      <el-button
        type="info"
        @click="visible = false"
      >
        关闭
      </el-button>
    </template>
  </el-dialog>
</template>
