<script setup lang="ts">
import { type GameListItem, type GameListSearchParams } from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import GameListModal from './components/GameListModal.vue'
import Plus from '~icons/ep/plus'
import { getGameList } from '@/api/game/list'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GameList'
})

// 组件实例
const modalRef = useTemplateRef('modal')
const searchParams = ref<GameListSearchParams>({})
const countries = ref<string[][]>([])

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams,
  fetchApi: getGameList
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleCreate = () => {
  modalRef.value.open('add')
}

const handleEdit = (row: GameListItem) => {
  modalRef.value.open('edit', row)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns()"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      >
        <template #plus-field-countryCodeList>
          <CountryCascader
            v-model="countries"
            :label="t('game.list.country')"
            item-style="width: 320px"
            :maxTags="1"
            @change="(val: string[]) => (searchParams.countryList = val)"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.gameList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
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
            <!-- 游戏预览链接 -->
            <template #previewUrl="{ row }">
              <el-link
                v-if="row.previewUrl"
                :href="row.previewUrl"
                target="_blank"
                type="primary"
              >
                {{ t('game.preview') }}
              </el-link>

              <span v-else>-</span>
            </template>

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
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <GameListModal
      ref="modal"
      @confirm="fetchData"
    />
  </div>
</template>
