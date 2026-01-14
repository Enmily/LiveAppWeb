<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { type GameConfigListItem } from './types'
import GameConfigModal from './components/GameConfigModal.vue'
import Plus from '~icons/ep/plus'
import TeamManageModal from './components/TeamManageModal.vue'
import { activityPageList } from '@/api/game/gameActivityConfig'
import { getTableColumns } from './columnsConfig'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GameActivityConfig'
})

const tableRef = ref<PureTableInstance>()
const modalRef = useTemplateRef('modal')
const teamManageModalRef = ref<typeof TeamManageModal>()

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  fetchApi: activityPageList
})

const handleCreate = () => {
  modalRef.value.open('add')
}

const handleTeamOperate = () => {
  teamManageModalRef.value.open()
}

const handleEdit = (row: GameConfigListItem) => {
  modalRef.value.open('edit', row)
}

const handleView = (row: GameConfigListItem) => {
  modalRef.value.open('view', row)
}
</script>

<template>
  <div>
    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.gameActivityConfig')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleTeamOperate"
          >
            {{ t('gameActivityConfig.teamManage') }}
          </el-button>

          <el-button
            :icon="Plus"
            type="primary"
            @click="handleCreate"
          >
            {{ t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <!-- 操作列 -->
            <template #operation="{ row }">
              <el-space>
                <el-button
                  link
                  type="primary"
                  @click="handleEdit(row)"
                >
                  {{ t('buttons.edit') }}
                </el-button>

                <el-button
                  link
                  type="primary"
                  @click="handleView(row)"
                >
                  {{ t('gameActivityConfig.view') }}
                </el-button>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <GameConfigModal
      ref="modal"
      @confirm="fetchData"
    />

    <TeamManageModal
      ref="teamManageModalRef"
      @confirm="fetchData"
    />
  </div>
</template>
