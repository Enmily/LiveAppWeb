<script setup lang="ts">
import {
  type GameActivitySlotItem,
  type GameCascaderValue,
  type GameConfigAddFormData,
  type GameConfigEditFormData,
  type GameConfigListItem,
  type GameConfigModalType,
  type GameRuleItemExpose,
  type GameRushTime,
  GameSlotType,
  type IGameTree
} from '../types'
import {
  activityDetailApi,
  editActivityApi,
  fetchGameTree,
  saveActivityApi
} from '@/api/game/gameActivityConfig'
import { computed, nextTick, ref } from 'vue'
import GameRuleItem from './GameRuleItem.vue'

import type { FormRules } from 'element-plus'
import { getActivityAreaOptions } from '../columnsConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameConfigModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const pageLoading = ref(false)
// 用于丢弃乱序到达的旧请求响应：getGameTree 每次调用前 ++，回调里比对快照
let gameTreeReqSeq = 0
const type = ref<GameConfigModalType>('add')
const formRef = ref<ElFormInstance>()
const rowData = ref<GameConfigListItem>()
const slotList = ref<GameActivitySlotItem[]>([])
const gameRefs = ref<GameRuleItemExpose[]>([])

// 超过该数量时启用折叠/展开功能
const DEFAULT_VISIBLE_COUNT = 3
const isExpanded = ref(false)
// sticky 位：一旦展开或提交过就保持全量挂载，避免反复折叠/展开重新挂载带来的卡顿
const hasEverExpanded = ref(false)
const shouldShowToggle = computed(
  () => slotList.value.length > DEFAULT_VISIBLE_COUNT
)
const hiddenCount = computed(() =>
  Math.max(0, slotList.value.length - DEFAULT_VISIBLE_COUNT)
)

const toggleExpand = async () => {
  // 首次展开需要先挂载剩余项，等下一 tick 渲染完再切换可见状态
  if (!isExpanded.value && !hasEverExpanded.value) {
    hasEverExpanded.value = true
    await nextTick()
  }
  isExpanded.value = !isExpanded.value
}

type FormModel = {
  id?: number
  region: string
  status: string
}

const formData = ref<FormModel>({
  id: null,
  region: 'TR',
  status: 'normal'
})

const rules: FormRules = {
  region: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const addGame = () => {
  slotList.value.unshift({})
}

const removeGame = (index: number) => {
  slotList.value.splice(index, 1)
}

const resetForm = () => {
  slotList.value = []
  gameRefs.value = []
  isExpanded.value = false
  hasEverExpanded.value = false
  formRef.value?.resetFields()
}

const setGameIdToFetch = (gameId?: string | GameCascaderValue) =>
  // 兼容el-calendar的gameId格式
  {
    if (!gameId) {
      return undefined
    }
    if (typeof gameId === 'string') {
      return gameId
    }
    return gameId[0]?.[0]
  }

const open = async (
  modalType: GameConfigModalType,
  row?: GameConfigListItem
) => {
  visible.value = true
  type.value = modalType
  // 每次打开弹窗都默认折叠，避免外部生命周期漏掉重置
  isExpanded.value = false
  hasEverExpanded.value = false
  // 每次打开都拉最新 categoryGameTree，反映「游戏管理」里的增删
  // 串行而非并行：edit/view 模式下，cascader 选项必须先于 detail 数据填入，否则无法 highlight 已选游戏
  await getGameTree()
  if (modalType === 'add') {
    slotList.value = []
    gameRefs.value = []
    formData.value = {
      id: null,
      region: 'TR',
      status: 'normal'
    }
  }
  if (modalType === 'view' || modalType === 'edit') {
    pageLoading.value = true
    rowData.value = row
    try {
      const res = await activityDetailApi({ activityId: row.id })

      if (res.resultCode === 1) {
        const response = res.result

        const serverGroups = response.slotList || []

        slotList.value = serverGroups.map(gameItem => ({
          ...gameItem,
          gameId:
            gameItem.slotType === GameSlotType.Group
              ? gameItem.slotItems
              : gameItem.gameId,
          rushTime: [gameItem.rankingStart, gameItem.rankingEnd],
          calendarGameRewards: gameItem.calendarGameRewards || []
        }))

        formData.value = {
          id: response.id,
          region: response.region,
          status: response.status
        }
      }
    } catch (error) {
      console.error(error)
    } finally {
      pageLoading.value = false
    }
  }
}

const close = () => {
  resetForm()
  formData.value = {
    id: undefined,
    region: 'TR',
    status: 'normal'
  }
  // 让所有 in-flight tree 请求失效
  ++gameTreeReqSeq
  visible.value = false
}

const handleConfirm = async () => {
  loading.value = true

  // 确保所有 GameRuleItem 已挂载，以便遍历 ref 完整校验
  if (!hasEverExpanded.value) {
    hasEverExpanded.value = true
    await nextTick()
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('Form validate error!', e)
    loading.value = false
    return
  }

  const rushTimes: GameRushTime[] = []

  for (const comp of gameRefs.value) {
    const ok = await comp.validate()

    if (!ok) {
      message(t('gameActivityConfig.formValidateFailed'), { type: 'error' })
      loading.value = false
      return
    }

    const rushTime = comp.getRushTime()

    if (
      rushTimes.some(
        item =>
          item[0].slice(0, 13) === rushTime[0].slice(0, 13) &&
          item[1].slice(0, 13) === rushTime[1].slice(0, 13)
      )
    ) {
      message(t('gameActivityConfig.timeConflict'), { type: 'error' })
      loading.value = false
      return
    }
    rushTimes.push(rushTime)
  }

  try {
    const normalizeHourString = (v?: string) =>
      v && /^\d{4}-\d{2}-\d{2} \d{2}$/.test(v) ? `${v}:00:00` : v

    const list: GameActivitySlotItem[] = slotList.value.map(g => ({
      ...g,
      gameId:
        g.slotType === GameSlotType.Group
          ? undefined
          : setGameIdToFetch(g.gameId),
      slotItems:
        g.slotType === GameSlotType.Group && Array.isArray(g.gameId)
          ? g.gameId
          : undefined,
      rankingStart: normalizeHourString(
        Array.isArray(g.rushTime) ? g.rushTime[0] : g.rankingStart
      ),
      rankingEnd: normalizeHourString(
        Array.isArray(g.rushTime) ? g.rushTime[1] : g.rankingEnd
      )
    }))

    const baseData: GameConfigAddFormData = {
      region: formData.value.region,
      status: formData.value.status
    }

    if (type.value === 'edit' && !formData.value.id) {
      message(t('tips.operateFailed'), { type: 'error' })
      return
    }

    const res =
      type.value === 'add'
        ? await saveActivityApi(baseData)
        : await editActivityApi({
            ...baseData,
            id: formData.value.id,
            slotList: list
          } as GameConfigEditFormData)

    if (res.resultCode === 1) {
      message(t('operation.success'), { type: 'success' })
      close()
      emits('confirm')
    } else {
      message(res.message, { type: 'error' })
    }
  } catch (error) {
    console.warn(error, 'error')
    message(t('tips.operateFailed'), {
      type: 'error'
    })
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  close()
  emits('cancel')
}

const modalTitle = computed(() => {
  if (type.value === 'add') {
    return t('buttons.add')
  }
  if (type.value === 'edit') {
    return t('buttons.edit')
  }
  return t('gameActivityConfig.view')
})

const gameTreeMap = new Map<string, IGameTree>()
/**
 * 递归生成游戏树Map，同时添加parentId
 */
const getGameTreeMap = (gameTreeList: IGameTree[], parentId?: string) => {
  gameTreeList.forEach(game => {
    if (parentId) {
      game.parentId = parentId
    }
    gameTreeMap.set(game.id, game)
    if (game.children?.length) {
      getGameTreeMap(game.children, game.id)
    }
  })
}
const gameTreeList = ref<IGameTree[]>([])
const getGameTree = async () => {
  const myReq = ++gameTreeReqSeq

  try {
    const res = await fetchGameTree()

    if (myReq !== gameTreeReqSeq || !visible.value) {
      return
    }
    if (res.resultCode === 1) {
      // 重复调用前清掉实例级 map，避免「游戏管理」改动后旧节点残留
      gameTreeMap.clear()
      gameTreeList.value = res.result?.tree || []
      getGameTreeMap(gameTreeList.value)
    }
  } catch (error) {
    if (myReq !== gameTreeReqSeq || !visible.value) {
      return
    }
    console.error(error)
  }
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    class="game-config-modal"
    width="950px"
    draggable
    :title="modalTitle"
    :close-on-click-modal="false"
    @closed="close"
  >
    <el-form
      ref="formRef"
      v-loading="pageLoading"
      :model="formData"
      :rules="rules"
      label-position="right"
      label-width="auto"
    >
      <el-form-item
        :label="t('gameActivityConfig.activityArea')"
        prop="region"
      >
        <el-select
          v-model="formData.region"
          style="width: 100%"
          :disabled="type === 'view'"
        >
          <el-option
            v-for="option in getActivityAreaOptions()"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="type === 'edit'"
        label=" "
      >
        <CustomButton
          type="primary"
          @click="addGame"
        >
          {{ t('gameActivityConfig.addGame') }}
        </CustomButton>
      </el-form-item>

      <template v-if="type === 'edit' || type === 'view'">
        <div
          v-for="(_game, idx) in slotList"
          v-show="isExpanded || idx < DEFAULT_VISIBLE_COUNT"
          :key="idx"
          class="mt-2"
        >
          <GameRuleItem
            v-if="hasEverExpanded || idx < DEFAULT_VISIBLE_COUNT"
            ref="gameRefs"
            v-model="slotList[idx]"
            :disabled="type === 'view'"
            :type="type"
            :row-data="rowData"
            :game-options="gameTreeList"
            @remove="removeGame(idx)"
          />
        </div>

        <div
          v-if="shouldShowToggle"
          class="mt-2 flex justify-center"
        >
          <CustomButton
            scene="inline"
            type="primary"
            @click="toggleExpand"
          >
            {{
              isExpanded
                ? t('buttons.collapse')
                : t('gameActivityConfig.expandRemaining', {
                    count: hiddenCount
                  })
            }}
          </CustomButton>
        </div>
      </template>

      <el-form-item
        :label="t('common.status')"
        prop="status"
      >
        <el-switch
          v-model="formData.status"
          :disabled="type === 'view'"
          active-value="normal"
          inactive-value="removed"
          :active-text="t('common.yes')"
          :inactive-text="t('common.no')"
          inline-prompt
        />
      </el-form-item>
    </el-form>

    <template
      v-if="!pageLoading"
      #footer
    >
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        v-if="['add', 'edit'].includes(type)"
        preset="confirm"
        :loading="loading"
        @click="handleConfirm"
      />
    </template>
  </el-dialog>
</template>

<style scoped>
.required-field :deep(.el-form-item__label)::before {
  margin-right: 4px;
  color: #f56c6c;
  content: '*';
}
</style>

<style>
.game-config-modal {
  display: flex;
  flex-direction: column;
  max-width: calc(100vw - 32px);
  max-height: calc(100vh - 32px);
  margin: 16px auto;
}

.game-config-modal .el-dialog__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.game-config-modal .el-dialog__footer {
  flex-shrink: 0;
}
</style>
