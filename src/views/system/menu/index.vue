<script setup lang="ts">
import type { MenuItem, MenuTreeItem } from '../types'
import { deleteMenu, getAllMenuList } from '@/api/system'
import { Icon } from '@iconify/vue'
import MenuModal from './components/MenuModal.vue'
import { cloneDeep } from '@pureadmin/utils'
import { handleTree } from '@/utils/tree'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useMenu } from './hook'
import { useRenderIcon } from '@/components/ReIcon/src/hooks'
import { useTable } from '@/hooks/useTable'

import AddFill from '~icons/ri/add-circle-line'
import Delete from '~icons/ep/delete'
import EditPen from '~icons/ep/edit-pen'

defineOptions({
  name: 'SystemMenu'
})

// 表单数据
const searchForm = ref({
  title: ''
})

const { colProps, searchColumns, tableColumns, getMenuType, handleMenuType } =
  useMenu()
const { loading, tableData, headerCellStyle, fetchData } = useTable({
  searchParams: searchForm,
  isPagination: false,
  fetchNonPaginationApi: () =>
    getAllMenuList().then(res => ({
      success: true,
      message: res.message,
      code: res.resultCode,
      timestamp: +res.time,
      result: handleTree(res.result)
    })),
  onError: e => {
    console.error(e)
    message(t('tips.loadMenuFailed'), { type: 'error' })
  }
})

// 删除菜单
const handleDelete = (row: MenuTreeItem) => {
  deleteMenu({ menuIds: [row.id] })
    .then(() => {
      message(t('tips.deleteSuccess'), { type: 'success' })
      fetchData()
    })
    .catch(err => {
      console.error(err)
      message(t('tips.deleteFailed'), { type: 'error' })
    })
}

// 格式化上级菜单选项
const formatHigherMenuOptions = (treeList: MenuTreeItem[]): MenuTreeItem[] => {
  if (!treeList || !treeList.length) {
    return []
  }
  const newTreeList = []

  for (let i = 0; i < treeList.length; i++) {
    treeList[i].title = t(treeList[i].title)
    formatHigherMenuOptions(treeList[i].children)
    newTreeList.push(treeList[i])
  }
  return newTreeList
}

const menuModalRef = ref<typeof MenuModal>()
const openMenuModal = (row?: MenuTreeItem, isEdit?: boolean) => {
  const higherMenuOptions = formatHigherMenuOptions(cloneDeep(tableData.value))

  if (isEdit) {
    menuModalRef.value.showEdit(row, higherMenuOptions)
    return
  }

  if (row) {
    // 新增子菜单
    menuModalRef.value.showAdd(higherMenuOptions, row.id)
  } else {
    // 新增根菜单
    menuModalRef.value.showAdd(higherMenuOptions)
  }
}

const onSearch = () => {
  if (!searchForm.value.title) {
    fetchData()
    return
  }

  loading.value = true
  getAllMenuList()
    .then(res => {
      const records = res.result || []
      let newData = records

      newData = records.filter((item: MenuItem) =>
        t(item.title).includes(searchForm.value.title)
      )

      tableData.value = handleTree(newData)
    })
    .catch(err => {
      console.error(err)
      message(t('tips.searchFailed'), { type: 'error' })
    })
    .finally(() => {
      loading.value = false
    })
}

const tableRef = ref<PureTableInstance>()
const onFullscreen = () => {
  // 重置表格高度
  tableRef.value.setAdaptive()
}
</script>

<template>
  <div class="system-menu-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        label-width="auto"
        label-position="right"
        :default-value="searchForm"
        :col-props="colProps"
        :has-unfold="false"
        :columns="searchColumns"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="fetchData"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.menu')"
        :columns="tableColumns"
        :is-expand-all="false"
        :table-ref="tableRef?.getTableRef()"
        @refresh="fetchData"
        @fullscreen="onFullscreen"
      >
        <template #buttons>
          <el-button
            type="success"
            :icon="useRenderIcon(AddFill)"
            @click="openMenuModal()"
          >
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            row-key="id"
            border
            adaptive
            show-overflow-tooltip
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :header-cell-style="headerCellStyle"
          >
            <template #title="{ row }">
              <span class="inline-block mr-1">
                <Icon
                  v-if="row.icon"
                  :icon="row.icon"
                  style="padding-top: 1px"
                />
              </span>

              <span>{{ t(row.title) }}</span>
            </template>

            <template #menuType="{ row }">
              <el-tag
                :size="size"
                :type="handleMenuType(row.menuType)"
                effect="plain"
              >
                {{ getMenuType(row.menuType, true) }}
              </el-tag>
            </template>

            <template #operation="{ row }">
              <el-button
                class="reset-margin"
                link
                type="primary"
                :size="size"
                :icon="useRenderIcon(EditPen)"
                @click="openMenuModal(row, true)"
              >
                {{ t('buttons.edit') }}
              </el-button>

              <el-button
                v-show="row.menuType !== 3"
                class="reset-margin"
                link
                type="primary"
                :size="size"
                :icon="useRenderIcon(AddFill)"
                @click="openMenuModal(row)"
              >
                {{ t('buttons.add') }}
              </el-button>

              <el-popconfirm
                :title="t('tips.confirmDelete')"
                @confirm="handleDelete(row)"
              >
                <template #reference>
                  <el-button
                    class="reset-margin"
                    link
                    type="primary"
                    :size="size"
                    :icon="useRenderIcon(Delete)"
                  >
                    {{ t('buttons.delete') }}
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <MenuModal
      ref="menuModalRef"
      @refresh="fetchData"
    />
  </div>
</template>

<style lang="scss" scoped>
.system-menu-page {
  :deep(.el-table__inner-wrapper::before) {
    height: 0;
  }
}
</style>
