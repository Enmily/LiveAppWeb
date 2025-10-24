<script setup lang="ts">
import { Check, Close, Download } from '@element-plus/icons-vue'
import type { BatchResult } from '@/types/anchor/ultimateViewList'

import { computed } from 'vue'
import { downloadBlob } from '@kiti/utils'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

// 定义组件属性
interface Props {
  visible: boolean
  batchResult: BatchResult
}

// 定义组件事件
interface Emits {
  (e: 'update:visible', value: boolean): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()
const { successColumns, failColumns } = getPageConfig()

// 计算属性：对话框可见性
const dialogVisible = computed({
  get: () => props.visible,
  set: value => emit('update:visible', value)
})

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false)
}

// 导出结果
const handleExport = () => {
  // 创建HTML表格
  const table = document.createElement('table')

  table.setAttribute('border', '1')
  table.setAttribute('cellspacing', '0')
  table.setAttribute('cellpadding', '5')

  // 添加表头
  const thead = document.createElement('thead')
  const headerRow = document.createElement('tr')
  const headers = [
    t('anchor.ultimateViewList.anchorId'),
    // t('anchor.ultimateViewList.agentId'),
    // t('anchor.ultimateViewList.oldLevel'),
    t('anchor.ultimateViewList.newLevel'),
    t('anchor.ultimateViewList.result')
  ]

  headers.forEach(header => {
    const th = document.createElement('th')

    th.style.backgroundColor = '#f0f0f0'
    th.style.fontWeight = 'bold'
    th.style.textAlign = 'center'
    th.innerHTML = header
    headerRow.appendChild(th)
  })
  thead.appendChild(headerRow)
  table.appendChild(thead)

  // 添加成功记录
  const tbody = document.createElement('tbody')

  props.batchResult.success.forEach(item => {
    const tr = document.createElement('tr')

    tr.style.backgroundColor = '#f6ffed'
    ;[
      item.anchorId || '',
      // item.unionBossId || '',
      // item.oldLevel || '',
      item.newCommissionStatus || '',
      item.message || ''
    ].forEach(cell => {
      const td = document.createElement('td')

      td.style.textAlign = 'center'
      td.innerHTML = cell
      tr.appendChild(td)
    })
    tbody.appendChild(tr)
  })

  // 添加失败记录
  props.batchResult.fail.forEach(item => {
    const tr = document.createElement('tr')

    tr.style.backgroundColor = '#fff1f0'
    ;[
      item.anchorId || '',
      // item.unionBossId || '',
      // item.oldLevel || '',
      item.newCommissionStatus || '',
      item.message || ''
    ].forEach(cell => {
      const td = document.createElement('td')

      td.style.textAlign = 'center'
      td.innerHTML = cell
      tr.appendChild(td)
    })
    tbody.appendChild(tr)
  })

  table.appendChild(tbody)

  // 设置表格样式
  const style = document.createElement('style')

  style.textContent = `
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th, td {
      border: 1px solid #000;
      padding: 8px;
    }
    th {
      background-color: #f0f0f0;
      font-weight: bold;
    }
    .success-row {
      background-color: #f6ffed;
    }
    .fail-row {
      background-color: #fff1f0;
    }
  `

  // 创建完整的HTML文档
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>${style.textContent}</style>
      </head>
      <body>
        <h2 style="text-align: center;">${t('anchor.ultimateViewList.batchResultTitle')}</h2>
        <p style="text-align: right;">${t('anchor.ultimateViewList.exportTime')}：${new Date().toLocaleString()}</p>
        ${table.outerHTML}
      </body>
    </html>
  `

  // 创建Blob对象
  const blob = new Blob([html], {
    type: 'application/vnd.ms-excel;charset=utf-8'
  })

  // 使用 downloadBlob 方法下载文件
  const filename = `批量修改结果_${new Date().toLocaleDateString()}.xls`

  downloadBlob(blob, filename)

  message(t('anchor.ultimateViewList.exportSuccess'), { type: 'success' })
}
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="t('anchor.ultimateViewList.batchResultTitle')"
    width="900px"
    :before-close="handleClose"
  >
    <div class="batch-result-content">
      <!-- 成功结果 -->
      <div class="result-section">
        <h4 class="result-title success">
          <el-icon class="mr-1">
            <Check />
          </el-icon>
          {{ t('anchor.ultimateViewList.successRecords') }}
          ({{ batchResult.success.length }})
        </h4>

        <PureTable
          :data="batchResult.success"
          :columns="successColumns"
          align-whole="center"
          border
          size="small"
          max-height="200"
        />
      </div>

      <!-- 失败结果 -->
      <div
        v-if="batchResult.fail.length > 0"
        class="result-section"
      >
        <h4 class="result-title fail">
          <el-icon class="mr-1">
            <Close />
          </el-icon>
          {{ t('anchor.ultimateViewList.failRecords') }}
          ({{ batchResult.fail.length }})
        </h4>

        <PureTable
          :data="batchResult.fail"
          :columns="failColumns"
          align-whole="center"
          border
          size="small"
          max-height="200"
        />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          {{ t('buttons.cancel') }}
        </el-button>

        <el-button
          type="primary"
          :icon="Download"
          @click="handleExport"
        >
          {{ t('anchor.ultimateViewList.exportResult') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.batch-result-content {
  .result-section {
    margin-bottom: 24px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .result-title {
    display: flex;
    align-items: center;
    padding: 8px 0;
    margin-bottom: 12px;
    font-size: 16px;
    font-weight: 600;

    &.success {
      color: #67c23a;
    }

    &.fail {
      color: #f56c6c;
    }
  }

  .empty-content {
    padding: 0;
  }
}

.dialog-footer {
  text-align: right;

  .el-button {
    margin-left: 8px;
  }
}
</style>
