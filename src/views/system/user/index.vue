<script setup lang="ts">
import { deleteUser, getUserList } from '@/api/system'
import AssignRoleModal from './components/AssignRoleModal.vue'
import type { UserInfo } from '../types'
import UserModal from './components/UserModal.vue'
import { filterEmptyParams } from '@kiti/utils'
import { getKeyList } from '@pureadmin/utils'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useRenderIcon } from '@/components/ReIcon/src/hooks'
import { useTable } from '@/hooks/useTable'
import { useUser } from './hook'

import AddFill from '~icons/ri/add-circle-line'
import Delete from '~icons/ep/delete'
import EditPen from '~icons/ep/edit-pen'
import Role from '~icons/ri/admin-line'

defineOptions({
  name: 'SystemUser'
})

const selectedNum = ref(0)
const searchForm = ref({
  username: '',
  status: '',
  roles: ''
})

const { colProps, searchColumns, tableColumns, roleObj, regionMap } = useUser()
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
    getUserList(params).then(res => ({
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
    message('查询用户列表失败', { type: 'error' })
  }
})

const tableRef = ref<PureTableInstance>()
const onSelectionChange = (vals: UserInfo[]) => {
  selectedNum.value = vals.length
  // 重置表格高度
  tableRef.value?.setAdaptive()
}

const onSelectionCancel = () => {
  selectedNum.value = 0
  // 用于多选表格，清空用户的选择
  tableRef.value.getTableRef().clearSelection()
}

const onBatchDel = (userId?: string) => {
  const ids = []

  if (userId) {
    ids.push(userId)
  } else {
    const curSelected = tableRef.value?.getTableRef().getSelectionRows()

    if (!curSelected || curSelected.length === 0) {
      message('请先选择要删除的项', { type: 'warning' })
      return
    }
    ids.push(...getKeyList(curSelected, 'userId'))
  }

  deleteUser({
    userIds: ids
  })
    .then(() => {
      message(`已删除 ${ids.length} 条数据`, {
        type: 'success'
      })
      tableRef.value.getTableRef().clearSelection()
      fetchData()
    })
    .catch(e => {
      console.error(e)
      message('删除失败', { type: 'error' })
    })
}

const userModalRef = ref<typeof UserModal>()
const openUserModal = (row?: UserInfo) => {
  row ? userModalRef.value.showEdit(row) : userModalRef.value.showAdd()
}

const assignRoleModalRef = ref<typeof AssignRoleModal>()
const handleRole = async (row: UserInfo) => {
  assignRoleModalRef.value.show(row)
}
</script>

<template>
  <div class="system-user-page">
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
        :title="t('menus.user')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="success"
            :icon="useRenderIcon(AddFill)"
            @click="openUserModal()"
          >
            新增用户
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <div
            v-if="selectedNum > 0"
            v-motion-fade
            class="bg-[var(--el-fill-color-light)] w-full h-[46px] mb-2 pl-4 flex items-center"
          >
            <div class="flex-auto">
              <span
                style="font-size: var(--el-font-size-base)"
                class="text-[rgba(42,46,54,0.5)] dark:text-[rgba(220,220,242,0.5)]"
              >
                已选 {{ selectedNum }} 项
              </span>

              <el-button
                type="primary"
                text
                @click="onSelectionCancel"
              >
                取消选择
              </el-button>
            </div>

            <el-popconfirm
              title="是否确认删除选中的用户"
              @confirm="onBatchDel()"
            >
              <template #reference>
                <el-button
                  type="danger"
                  text
                  class="mr-1!"
                >
                  批量删除
                </el-button>
              </template>
            </el-popconfirm>
          </div>

          <PureTable
            ref="tableRef"
            row-key="userId"
            border
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :header-cell-style="headerCellStyle"
            @selection-change="onSelectionChange"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #username="{ row: { username, avatar } }">
              <div class="table-username-avatar">
                <el-image
                  fit="cover"
                  :preview-teleported="true"
                  :src="avatar || 'default_avatar.png'"
                  :preview-src-list="[avatar || 'default_avatar.png']"
                  class="w-[24px] h-[24px] rounded-full align-middle"
                />

                <span class="ml-2">{{ username }}</span>
              </div>
            </template>

            <template #roles="{ row: { roles } }">
              <div class="table-roles">
                <el-tag
                  v-for="roleId in roles"
                  :key="roleId"
                  class="m-0.5"
                  effect="plain"
                >
                  {{ roleObj.roleMap?.[roleId] }}
                </el-tag>
              </div>
            </template>

            <template #regions="{ row: { regions } }">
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
            </template>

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
                  @click="openUserModal(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-button
                  class="reset-margin"
                  link
                  type="primary"
                  :size="size"
                  :icon="useRenderIcon(Role)"
                  @click="handleRole(row)"
                >
                  {{ t('field.role') }}
                </el-button>

                <el-popconfirm
                  :title="`是否确认删除 ${row.username} 用户`"
                  @confirm="onBatchDel(row.userId)"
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
              </div>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <UserModal
      ref="userModalRef"
      @refresh="fetchData"
    />

    <Suspense>
      <AssignRoleModal
        ref="assignRoleModalRef"
        :roleObj="roleObj"
        @refresh="fetchData"
      />
    </Suspense>
  </div>
</template>
