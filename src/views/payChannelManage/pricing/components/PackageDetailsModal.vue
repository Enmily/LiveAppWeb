<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { PackageDetails } from '../types'
import PureTable from '@pureadmin/table'
import { getPageConfig } from '../pageConfig'
import { postPayChannelSetDetail } from '@/api/payChannelSet'

import { message } from '@/utils/message'

import { t } from '@/plugins/i18n'

interface Emits {
  (e: 'success'): void
}

const emit = defineEmits<Emits>()
const visible = ref(false)
const loading = ref(false)

// 套餐详情数据
const approvingList = ref<PackageDetails>([])
const activeList = ref<PackageDetails>([])
const orderNo = ref<string>('')
const { packageDetailsColumns } = getPageConfig()

// 打开模态框
const open = async (row: { orderNo: string }) => {
  visible.value = true
  orderNo.value = row.orderNo
  loading.value = true

  try {
    await getPackageDetails()
  } finally {
    loading.value = false
  }
}

// 渲染区块（去重模板）
const sections = computed(() => [
  { title: '生效中', list: activeList.value },
  { title: '待审批', list: approvingList.value }
])

// 关闭弹窗
const handleClose = () => {
  visible.value = false
  approvingList.value = []
  activeList.value = []
}
const getPackageDetails = async () => {
  const res = await postPayChannelSetDetail({
    orderNo: orderNo.value
  })

  if (res.resultCode === 1) {
    approvingList.value = res.result.approvingList
    activeList.value = res.result.activeList
  } else {
    message(res.message, { type: 'warning' })
  }
}

onMounted(() => {})
// 暴露方法给父组件
defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('payChannelManage.pricing.buttons.packageDetailsPreview')"
    width="90%"
    :before-close="handleClose"
    @close="handleClose"
  >
    <div
      v-loading="loading"
      class="package-details-modal"
    >
      <template
        v-for="section in sections"
        :key="section.title"
      >
        <el-card
          v-if="section?.list?.length > 0"
          class="mt-2"
        >
          <h3 class="package-title">{{ section.title }}</h3>

          <PureTable
            :data="section.list"
            :columns="packageDetailsColumns"
            border
            style="width: 100%"
            label-width="auto"
            align="center"
            row-key="id"
          />
        </el-card>
      </template>

      <!-- 空状态 -->
      <el-empty
        v-if="!loading && sections.every(section => !section.list?.length)"
        description="暂无套餐数据"
      />
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleClose"
      />
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.package-details-modal {
  .package-title {
    padding: 12px 0;
    margin-bottom: 20px;
    font-size: 16px;
    font-weight: 600;
    color: #333;
    border-bottom: 2px solid #409eff;
  }
}
</style>
