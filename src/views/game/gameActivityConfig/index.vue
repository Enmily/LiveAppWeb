<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { type GameConfigListItem } from './types'
import GameConfigModal from './components/GameConfigModal.vue'
import GameManageModal from './components/GameManageModal.vue'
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
const gameManageModalRef = ref<typeof GameManageModal>()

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

const handleGameManage = () => {
  gameManageModalRef.value?.open()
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
          <CustomButton
            type="primary"
            @click="handleGameManage"
          >
            {{ t('gameActivityConfig.gameManage') }}
          </CustomButton>

          <CustomButton
            type="primary"
            @click="handleTeamOperate"
          >
            {{ t('gameActivityConfig.teamManage') }}
          </CustomButton>

          <CustomButton
            preset="add"
            @click="handleCreate"
          />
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
                <CustomButton
                  preset="edit"
                  @click="handleEdit(row)"
                />

                <CustomButton
                  scene="operation"
                  type="primary"
                  @click="handleView(row)"
                >
                  {{ t('gameActivityConfig.view') }}
                </CustomButton>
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

    <GameManageModal
      ref="gameManageModalRef"
      @confirm="fetchData"
    />
  </div>
</template>
