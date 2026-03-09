<script setup lang="ts">
import { computed, ref } from 'vue'

import { getHistoryForm } from '@/api/userManage/vipManage'
import { t } from '@/plugins/i18n'

import type { LatestSvipUserInfo } from '../types'

const visible = ref(false)
const loading = ref(false)
const list = ref<LatestSvipUserInfo[]>([])

const open = async (userId: string) => {
  visible.value = true
  loading.value = true
  try {
    const res = await getHistoryForm({ userId })

    list.value =
      res?.result?.map(item => ({
        ...item,
        screenshots: item.screenshots?.filter(s => s) ?? []
      })) ?? []
  } finally {
    loading.value = false
  }
}

const close = () => {
  visible.value = false
  list.value = []
}

defineExpose({ open, close })
</script>

<template>
  <el-drawer
    v-model="visible"
    :title="t('vipManage.viewHistoryForm')"
    direction="rtl"
    size="40%"
  >
    <el-scrollbar
      height="100%"
      wrap-style="overflow-x: auto"
      view-style="min-width: 0;"
    >
      <div
        v-if="loading"
        style="padding: 16px"
      >
        <el-skeleton
          :rows="3"
          animated
        />
      </div>

      <div v-else>
        <el-empty
          v-if="!list.length"
          description="No Data"
        />

        <el-space
          v-else
          direction="vertical"
          style="width: 100%"
        >
          <el-card
            v-for="(item, idx) in list"
            :key="idx"
            shadow="hover"
            style="width: 100%"
          >
            <el-descriptions
              :column="1"
              size="small"
              border
            >
              <el-descriptions-item :label="t('vipManage.table.whatsapp')">
                {{ item.whatsapp || '-' }}
              </el-descriptions-item>

              <el-descriptions-item :label="t('vipManage.table.info')">
                <div
                  v-if="item.externalIdentity?.length"
                  class="flex flex-col gap-4"
                >
                  <div
                    v-for="(ei, i) in item.externalIdentity"
                    :key="i"
                    class="flex flex-wrap gap-2"
                  >
                    <div class="identity-item">
                      <span class="identity-label">
                        {{ $t('vipManage.historyForm.appName') }}
                      </span>

                      <span class="identity-value">
                        {{ ei.appName || '-' }}
                      </span>
                    </div>

                    <div class="identity-item">
                      <span class="identity-label">
                        {{ $t('vipManage.historyForm.vipLevel') }}
                      </span>

                      <span class="identity-value">{{ ei.level || '-' }}</span>
                    </div>

                    <div class="identity-item">
                      <span class="identity-label">
                        {{ $t('vipManage.historyForm.accountId') }}
                      </span>

                      <span class="identity-value">
                        {{ ei.accountId || '-' }}
                      </span>
                    </div>
                  </div>
                </div>

                <div v-else>-</div>
              </el-descriptions-item>

              <el-descriptions-item :label="t('vipManage.table.screenshots')">
                <template v-if="item.screenshots.length">
                  <el-space>
                    <el-image
                      v-for="(screenshot, index) in item.screenshots"
                      :key="screenshot"
                      :src="screenshot"
                      :preview-src-list="item.screenshots"
                      show-progress
                      :initial-index="index"
                      fit="cover"
                      style="width: 120px; height: 120px"
                    />
                  </el-space>
                </template>

                <div v-else>-</div>
              </el-descriptions-item>

              <el-descriptions-item
                :label="t('vipManage.historyForm.createTime')"
              >
                {{ item.createTime || '-' }}
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-space>
      </div>
    </el-scrollbar>
  </el-drawer>
</template>

<style lang="scss" scoped>
:deep(.el-space__item) {
  width: 100%;
}

.identity-item {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
}

.identity-label {
  min-width: 80px;
  color: var(--el-text-color-secondary);
}

.identity-value {
  color: var(--el-text-color-primary);
}
</style>
