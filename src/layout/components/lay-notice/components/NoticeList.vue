<script setup lang="ts">
import { ListItem } from '../data'
import NoticeItem from './NoticeItem.vue'
import { PropType } from 'vue'
import { t } from '@/plugins/i18n'

defineProps({
  list: {
    type: Array as PropType<Array<ListItem>>,
    default: () => []
  },
  emptyText: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <div v-if="list.length">
    <NoticeItem
      v-for="(item, index) in list"
      :key="index"
      :noticeItem="item"
    />
  </div>

  <el-empty
    v-else
    :description="t(emptyText)"
  />
</template>
