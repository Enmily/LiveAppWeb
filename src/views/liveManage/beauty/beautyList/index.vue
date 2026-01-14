<script setup lang="ts">
import { CollectionTag, Document, Picture, Plus } from '@element-plus/icons-vue'
import BeautyModal from './components/BeautyModal/index.vue'
import BeautyTagModal from './components/BeautyTagModal/index.vue'
import { ListFilter } from './types'
import { getList } from '@/api/liveManage/beautyList'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'BeautyList'
})

const filterDefaults = () => ({
  tagName: null,
  resourceName: null,
  type: null,
  useFlag: null
})

const searchForm = ref<ListFilter>(filterDefaults())
const beautyModalRef = ref<typeof BeautyModal>()
const tagModalRef = ref<typeof BeautyTagModal>()
const { searchColumns, tableColumns, typeOptions } = getPageConfig()

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: getList,
  onError: err => {
    console.error(err)
    message(t('beautyList.tips.operateFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleAddBeauty = () => {
  beautyModalRef.value.addBeauty()
}

const handleEditBeauty = row => {
  beautyModalRef.value.editBeauty(row)
}

const handleAddTag = () => {
  tagModalRef.value.addTag()
}

// 类型映射配置
const colors = {
  0: 'primary',
  1: 'success',
  2: 'info',
  3: 'warning',
  4: 'danger'
}

const handlePreviewFile = url => {
  if (url) {
    window.open(url)
  } else {
    message(t('tips.materialFileNotExist'), { type: 'error' })
  }
}

const handlePreviewIcon = url => {
  if (url) {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>图标预览</title>
        </head>
        <body>
          <img src="${url}" style="max-width: 100%; height: auto;" />
        </body>
      </html>
    `

    const blob = new Blob([htmlContent], { type: 'text/html' })
    const blobURL = URL.createObjectURL(blob)
    const imgWindow = window.open(blobURL, '_blank')

    // 当窗口关闭时释放 Blob URL
    if (imgWindow) {
      imgWindow.onload = () => {
        // 延迟释放 URL，确保窗口已完全加载
        setTimeout(() => URL.revokeObjectURL(blobURL), 100)
      }
    }
  } else {
    message(t('beautyList.tips.iconNotExist'), { type: 'error' })
  }
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.beautyList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleAddBeauty"
          >
            {{ t('beautyList.btns.addBeauty') }}
          </el-button>

          <el-button
            type="primary"
            :icon="CollectionTag"
            @click="handleAddTag"
          >
            {{ t('beautyList.btns.manageTag') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #typeSlot="{ row }">
              <el-tag :type="colors[row.type] || 'info'">
                {{ optionArrayToMap(typeOptions, 'value', 'label')[row.type] }}
              </el-tag>
            </template>

            <template #useFlagSlot="{ row }">
              <el-tag :type="row.useFlag === 1 ? 'success' : 'info'">
                {{
                  row.useFlag === 1
                    ? t('beautyList.useFlagLabel.use')
                    : t('beautyList.useFlagLabel.notUse')
                }}
              </el-tag>
            </template>

            <template #fileUrlSlot="{ row }">
              <el-tooltip
                placement="top"
                :content="t('beautyList.tips.clickSource')"
              >
                <el-button
                  type="text"
                  :icon="Document"
                  @click="handlePreviewFile(row.fileUrl)"
                >
                  {{ t('beautyList.btns.viewMaterial') }}
                </el-button>
              </el-tooltip>
            </template>

            <template #fileIconUrlSlot="{ row }">
              <el-tooltip
                placement="top"
                :content="t('beautyList.tips.clickViewIcon')"
              >
                <el-button
                  type="text"
                  :icon="Picture"
                  @click="handlePreviewIcon(row.fileIconUrl)"
                >
                  {{ t('beautyList.btns.viewIcon') }}
                </el-button>
              </el-tooltip>
            </template>

            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEditBeauty(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <BeautyModal
      ref="beautyModalRef"
      :fetchData="onSearch"
    />

    <BeautyTagModal
      ref="tagModalRef"
      :fetchData="onSearch"
    />
  </div>
</template>
