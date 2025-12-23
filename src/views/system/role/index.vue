<script setup lang="ts">
import { deleteRole, getRoleList } from '@/api/system'
import AssignMenuModal from './components/AssignMenuModal.vue'
import type { RoleItem } from '../types'
import RoleModal from './components/RoleModal.vue'
import { filterEmptyParams } from '@kiti/utils'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useRenderIcon } from '@/components/ReIcon/src/hooks'
import { useRole } from './hook'
import { useTable } from '@/hooks/useTable'

import AddFill from '~icons/ri/add-circle-line'
import Delete from '~icons/ep/delete'
import EditPen from '~icons/ep/edit-pen'
import Menu from '~icons/ep/menu'

defineOptions({
  name: 'SystemRole'
})

// 表单数据
const searchForm = ref({
  roleKey: '',
  roleName: '',
  status: ''
})

const tableRef = ref<PureTableInstance>()

const { colProps, searchColumns, tableColumns, regionMap } = useRole()
const {
  loading,
  pagination,
  tableData,
  headerCellStyle,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  searchParams: searchForm,
  fetchApi: (params: any) =>
    getRoleList(params).then(res => ({
      success: true,
      message: res.message,
      code: res.resultCode,
      timestamp: +res.time,
      result: res.result
    })),
  transformParams: (params, pagination) => ({
    ...filterEmptyParams(params),
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }),
  onError: e => {
    console.error(e)
    message('查询角色列表失败', { type: 'error' })
  }
})

const handleDelete = (row: RoleItem) => {
  deleteRole({ roleIds: [row.roleId] })
    .then(() => {
      message(`您删除了角色名称为 ${row.roleName} 的这条数据`, {
        type: 'success'
      })
      fetchData()
    })
    .catch(err => {
      console.error(err)
      message('删除角色失败', { type: 'error' })
    })
}

const roleModalRef = ref<typeof RoleModal>()
const openRoleModal = (row?: RoleItem) => {
  row ? roleModalRef.value.showEdit(row) : roleModalRef.value.showAdd()
}

const assignMenuModalRef = ref<typeof AssignMenuModal>()
const openMenuModal = (row: RoleItem) => {
  assignMenuModalRef.value.show(row)
}
</script>

<template>
  <div class="system-role-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        label-width="auto"
        label-position="right"
        :default-value="searchForm"
        :col-props="colProps"
        :has-unfold="false"
        :columns="searchColumns"
        @keydown.enter="fetchData"
        @search="fetchData"
        @reset="fetchData"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.role')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="success"
            :icon="useRenderIcon(AddFill)"
            @click="openRoleModal()"
          >
            新增角色
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            row-key="roleId"
            border
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :header-cell-style="headerCellStyle"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #permissions="{ row: { permissions } }">
              <div class="table-permissions">
                <el-tag
                  v-for="item in permissions"
                  :key="item"
                  class="m-0.5"
                  effect="plain"
                >
                  {{ item }}
                </el-tag>
              </div>
            </template>

            <!-- <template #regions="{ row: { regions } }">
              <div class="table-regions">
                <el-tag
                  v-for="item in regions"
                  :key="item"
                  class="m-0.5"
                  effect="plain"
                >
                  {{ regionMap[item] }}
                </el-tag>
              </div>
            </template> -->

            <!-- <template #status="{ row: { status } }">
              <div class="table-status">
                <el-tag
                  :type="status === 1 ? 'success' : 'danger'"
                  effect="plain"
                >
                  {{
                    status === 1 ? t('status.enabled') : t('status.disabled')
                  }}
                </el-tag>
              </div>
            </template> -->

            <template #operation="{ row }">
              <div class="table-operation">
                <el-button
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon(EditPen)"
                  @click="openRoleModal(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-popconfirm
                  :title="`是否确认删除 ${row.roleName} 角色`"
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

                <el-button
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon(Menu)"
                  @click="openMenuModal(row)"
                >
                  {{ t('permissions.menu') }}
                </el-button>
              </div>

              <!-- <el-dropdown>
              <el-button
                class="ml-3 mt-[2px]"
                link
                type="primary"
                :size="size"
                :icon="useRenderIcon(More)"
              />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button
                      :class="buttonClass"
                      link
                      type="primary"
                      :size="size"
                      :icon="useRenderIcon(Menu)"
                      @click="handleMenu"
                    >
                      菜单权限
                    </el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      :class="buttonClass"
                      link
                      type="primary"
                      :size="size"
                      :icon="useRenderIcon(Database)"
                      @click="handleDatabase"
                    >
                      数据权限
                    </el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown> -->
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <RoleModal
      ref="roleModalRef"
      @refresh="fetchData"
    />

    <AssignMenuModal
      ref="assignMenuModalRef"
      @refresh="fetchData"
    />
  </div>
</template>
