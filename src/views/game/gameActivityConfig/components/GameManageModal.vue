<script setup lang="ts">
import { GameCategoryCode, type IGameTree } from '../types'
import { computed, h, reactive, ref, watch } from 'vue'
import {
  deleteCategoryGameApi,
  fetchGameTree,
  saveCategoryGameApi
} from '@/api/game/gameActivityConfig'

import { ElMessageBox } from 'element-plus'
import type { GameListItem } from '@/views/game/list/types'
import GamePickerModal from './GamePickerModal.vue'
import { getGameCategoryOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameManageModal'
})

// 后端 categoryGameTree 顶层"综合类游戏"聚合节点 id；
// 该节点 children 才是 4 个分类节点，分类节点 id 形如 `mix_FISHING`、`mix_NORMAL_BETTING`...
const MIX_GROUP_ID = 'mix'
const MIX_CATEGORY_PREFIX = 'mix_'

const emit = defineEmits<{
  confirm: []
}>()

// 用于丢弃乱序到达的旧请求响应：refreshTree 每次调用前 ++，回调里比对快照
let treeReqSeq = 0

const visible = ref(false)
const treeLoading = ref(false)
const submitLoading = ref(false)
const loadFailed = ref(false)
// 用 reactive Set 跟踪并发删除的 gameId，避免 loading 标记被覆盖
const deletingIds = reactive<Set<string>>(new Set())
const tree = ref<IGameTree[]>([])
const currentCategory = ref<GameCategoryCode>(GameCategoryCode.Fishing)
const pickerRef = ref<typeof GamePickerModal>()

const categoryOptions = computed(() => getGameCategoryOptions())

// tree 顶层"综合类游戏"聚合节点
const mixGroupNode = computed(() => tree.value.find(n => n.id === MIX_GROUP_ID))

// 当前分类节点在 mix 容器的 children 里，id 形如 `mix_FISHING`
const currentCategoryNode = computed(() =>
  mixGroupNode.value?.children?.find(
    n => n.id === `${MIX_CATEGORY_PREFIX}${currentCategory.value}`
  )
)

const currentGames = computed<IGameTree[]>(
  () => currentCategoryNode.value?.children ?? []
)

// 后端契约偏移（mix 容器或分类节点缺失）→「分类配置异常」
// 否则→「该分类暂无游戏，请点击新增」
const tableEmptyText = computed(() => {
  if (loadFailed.value) {
    return t('gameActivityConfig.loadFailed')
  }

  if (tree.value.length === 0) {
    return t('gameActivityConfig.noGamesInCategory')
  }

  if (!mixGroupNode.value || !currentCategoryNode.value) {
    return t('gameActivityConfig.categoryNodeMissing')
  }

  return t('gameActivityConfig.noGamesInCategory')
})

// 开发环境下打 warn，便于定位后端契约问题
if (import.meta.env.DEV) {
  watch([tree, currentCategory], ([nextTree, code]) => {
    if (nextTree.length === 0) {
      return
    }

    const mix = nextTree.find(n => n.id === MIX_GROUP_ID)

    if (!mix) {
      console.warn(
        `[GameManageModal] categoryGameTree 顶层缺少 id="${MIX_GROUP_ID}" 的聚合节点，请检查后端契约`
      )

      return
    }

    const expectedId = `${MIX_CATEGORY_PREFIX}${code}`

    if (!mix.children?.some(n => n.id === expectedId)) {
      console.warn(
        `[GameManageModal] mix 节点下缺少 id="${expectedId}" 的分类节点，请检查后端契约`
      )
    }
  })
}

const tableColumns: TableColumnList = [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('gameActivityConfig.gameId'),
    prop: 'id',
    minWidth: 160
  },
  {
    label: t('gameActivityConfig.gameName'),
    prop: 'name',
    minWidth: 220
  },
  {
    label: t('common.operate'),
    slot: 'operation',
    width: 120,
    fixed: 'right'
  }
]

const refreshTree = async () => {
  const myReq = ++treeReqSeq

  treeLoading.value = true

  try {
    const res = await fetchGameTree()

    // 守卫：弹窗已关闭 / 已有更新的请求 → 当前响应过期，不再写入状态
    if (myReq !== treeReqSeq || !visible.value) {
      return
    }
    if (res.resultCode === 1) {
      tree.value = res.result?.tree ?? []
      loadFailed.value = false
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'warning' })
      loadFailed.value = true
    }
  } catch (error) {
    if (myReq !== treeReqSeq || !visible.value) {
      return
    }
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
    loadFailed.value = true
  } finally {
    if (myReq === treeReqSeq) {
      treeLoading.value = false
    }
  }
}

const handleAdd = () => {
  pickerRef.value?.open()
}

const handlePicked = async (game: GameListItem) => {
  // 冻结当前分类，避免 confirm 与 commit 之间用户切换 dropdown 导致语义不一致
  const targetCategory = currentCategory.value
  const categoryLabel =
    categoryOptions.value.find(o => o.value === targetCategory)?.label ??
    targetCategory

  try {
    await ElMessageBox.confirm(
      h('div', null, [
        h('p', null, t('gameActivityConfig.confirmAddCategoryGame')),
        h(
          'p',
          null,
          t('gameActivityConfig.addCategoryGameTip', {
            category: categoryLabel,
            gameId: game.gameId,
            gameName: game.name
          })
        )
      ]),
      t('gameActivityConfig.tips'),
      {
        confirmButtonText: t('buttons.confirm'),
        cancelButtonText: t('buttons.cancel'),
        type: 'warning'
      }
    )
  } catch {
    return
  }

  let success = false

  submitLoading.value = true

  try {
    const res = await saveCategoryGameApi({
      categoryCode: targetCategory,
      gameId: game.gameId,
      gameName: game.name
    })

    if (res.resultCode === 1) {
      message(res.message || t('tips.operateSuccess'), { type: 'success' })
      success = true
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    submitLoading.value = false
  }

  // refreshTree 与提交结果解耦，避免它的异常冒泡覆盖 success 提示
  if (success) {
    emit('confirm')
    await refreshTree()
  }
}

const handleDelete = async (row: IGameTree) => {
  try {
    await ElMessageBox.confirm(
      h('div', null, [
        h('p', null, t('gameActivityConfig.confirmDeleteCategoryGame')),
        h(
          'p',
          null,
          t('gameActivityConfig.deleteCategoryGameTip', {
            gameId: row.id,
            gameName: row.name
          })
        )
      ]),
      t('gameActivityConfig.tips'),
      {
        confirmButtonText: t('buttons.confirm'),
        cancelButtonText: t('buttons.cancel'),
        type: 'warning'
      }
    )
  } catch {
    return
  }

  // Set 跟踪并发删除，多行同时删除时各自独立 loading
  if (deletingIds.has(row.id)) {
    return
  }
  deletingIds.add(row.id)

  let success = false

  try {
    const res = await deleteCategoryGameApi({ gameId: row.id })

    if (res.resultCode === 1) {
      message(res.message || t('tips.operateSuccess'), { type: 'success' })
      success = true
    } else {
      message(res.message || t('tips.operateFailed'), { type: 'warning' })
    }
  } catch (error) {
    console.error(error)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    deletingIds.delete(row.id)
  }

  if (success) {
    emit('confirm')
    await refreshTree()
  }
}

const resetState = () => {
  // 让所有 in-flight 请求失效，避免旧响应污染下次打开
  ++treeReqSeq
  tree.value = []
  loadFailed.value = false
  currentCategory.value = GameCategoryCode.Fishing
  deletingIds.clear()
  submitLoading.value = false
}

const open = () => {
  visible.value = true
  refreshTree()
}

const close = () => {
  visible.value = false
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="900px"
    draggable
    :title="t('gameActivityConfig.gameManage')"
    :close-on-click-modal="false"
    @closed="resetState"
  >
    <div class="game-manage-toolbar">
      <el-form
        inline
        label-position="right"
        label-width="auto"
      >
        <el-form-item :label="t('gameActivityConfig.gameCategory')">
          <el-select
            v-model="currentCategory"
            style="width: 220px"
          >
            <el-option
              v-for="option in categoryOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <CustomButton
        preset="add"
        :loading="submitLoading"
        @click="handleAdd"
      />
    </div>

    <PureTable
      v-loading="treeLoading"
      class="mt-2"
      border
      row-key="id"
      align-whole="center"
      max-height="50vh"
      :data="currentGames"
      :columns="tableColumns"
      :empty-text="tableEmptyText"
    >
      <template #operation="{ row }">
        <CustomButton
          preset="delete"
          :loading="deletingIds.has(row.id)"
          @click="handleDelete(row)"
        />
      </template>
    </PureTable>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />
    </template>

    <GamePickerModal
      ref="pickerRef"
      @confirm="handlePicked"
    />
  </el-dialog>
</template>

<style scoped lang="scss">
.game-manage-toolbar {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;
}
</style>
